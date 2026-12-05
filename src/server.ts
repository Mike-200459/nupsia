import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Hosting compresses every response at the edge. Never compress a body (gzip, brotli,
// CompressionStream) or set content-encoding here or in a server route: the body gets encoded
// twice and renders garbled.
const ADMIN_SESSION_COOKIE = "nupsia_admin_session";
const ADMIN_SESSION_SECONDS = 8 * 60 * 60;

function getAdminConfig(env: unknown) {
  const environment = (env ?? {}) as Record<string, string | undefined>;
  const processEnvironment = typeof process !== "undefined" ? process.env : undefined;
  return {
    email: environment["ADMIN_EMAIL"] ?? processEnvironment?.["ADMIN_EMAIL"] ?? "admin@nupsia.com",
    password: environment["ADMIN_PASSWORD"] ?? processEnvironment?.["ADMIN_PASSWORD"] ?? "Nupsia@2026!",
  };
}

function json(data: unknown, status = 200, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(extraHeaders);
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("cache-control", "no-store");
  return new Response(JSON.stringify(data), { status, headers });
}

function getCookie(request: Request, name: string): string | undefined {
  const cookie = request.headers.get("cookie") ?? "";
  return cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(base64);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function signSession(payload: string, password: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return bytesToBase64Url(new Uint8Array(signature));
}

async function verifySession(token: string | undefined, password: string): Promise<boolean> {
  if (!token) return false;
  const [payload, signature, ...extra] = token.split(".");
  if (!payload || !signature || extra.length) return false;

  try {
    const expected = await signSession(payload, password);
    if (signature !== expected) return false;
    const encoded = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as { exp?: number };
    return typeof encoded.exp === "number" && encoded.exp > Date.now();
  } catch {
    return false;
  }
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return difference === 0;
}

async function handleAdminApi(request: Request, env: unknown): Promise<Response | undefined> {
  const url = new URL(request.url);
  if (!url.pathname.startsWith("/api/admin/")) return undefined;

  const config = getAdminConfig(env);

  if (url.pathname === "/api/admin/session") {
    const token = getCookie(request, ADMIN_SESSION_COOKIE);
    return json({ authenticated: await verifySession(token, config.password) });
  }

  if (url.pathname === "/api/admin/logout" && request.method === "POST") {
    const headers = new Headers({ "set-cookie": `${ADMIN_SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
    return json({ authenticated: false }, 200, headers);
  }

  if (url.pathname !== "/api/admin/login" || request.method !== "POST") {
    return json({ error: "Route API invalide." }, 404);
  }

  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const emailValid = timingSafeEqual(String(body.email ?? "").trim().toLowerCase(), config.email.toLowerCase());
    const passwordValid = timingSafeEqual(String(body.password ?? ""), config.password);

    if (!emailValid || !passwordValid) {
      return json({ error: "Identifiants incorrects." }, 401);
    }

    const payload = bytesToBase64Url(
      new TextEncoder().encode(JSON.stringify({ exp: Date.now() + ADMIN_SESSION_SECONDS * 1000 })),
    );
    const signature = await signSession(payload, config.password);
    const token = `${payload}.${signature}`;
    const headers = new Headers({
      "set-cookie": `${ADMIN_SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${ADMIN_SESSION_SECONDS}`,
    });
    return json({ authenticated: true }, 200, headers);
  } catch {
    return json({ error: "Données de connexion invalides." }, 400);
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const adminApiResponse = await handleAdminApi(request, env);
    if (adminApiResponse) return adminApiResponse;

    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
