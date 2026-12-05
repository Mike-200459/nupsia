import { createAPIFileRoute } from "@tanstack/start/api";

export const Route = createAPIFileRoute("/api/upload-media")({
  POST: async ({ request }) => {
    // Fonction pour générer la signature Cloudinary
    async function generateSignature(timestamp: number, apiSecret: string): Promise<string> {
      const params = `timestamp=${timestamp}`;
      const encoder = new TextEncoder();
      const data = encoder.encode(params + apiSecret);
      const hashBuffer = await crypto.subtle.digest("SHA-256", data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
    }

    try {
      const body = await request.json();
      const { key, dataUrl } = body;

      if (!key || !dataUrl) {
        return new Response(JSON.stringify({ error: "Missing key or dataUrl" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }

      // Vérifier les variables d'environnement Cloudinary
      const cloudName = process.env.VITE_CLOUDINARY_CLOUD_NAME;
      const apiKey = process.env.CLOUDINARY_API_KEY;
      const apiSecret = process.env.CLOUDINARY_API_SECRET;

      if (!cloudName || !apiKey || !apiSecret) {
        return new Response(
          JSON.stringify({ error: "Cloudinary configuration missing" }), 
          {
            status: 500,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      // Upload vers Cloudinary
      const timestamp = Math.round(Date.now() / 1000);
      const signature = await generateSignature(timestamp, apiSecret);

      const formData = new FormData();
      formData.append("file", dataUrl);
      formData.append("timestamp", timestamp.toString());
      formData.append("api_key", apiKey);
      formData.append("signature", signature);
      formData.append("folder", "nupsia-media");
      formData.append("public_id", key);

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!uploadResponse.ok) {
        const error = await uploadResponse.text();
        console.error("Cloudinary upload error:", error);
        return new Response(
          JSON.stringify({ error: "Failed to upload to Cloudinary" }), 
          {
            status: 500,
            headers: { "Content-Type": "application/json" },
          }
        );
      }

      const result = await uploadResponse.json();

      return new Response(
        JSON.stringify({ 
          success: true, 
          url: result.secure_url 
        }), 
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    } catch (error) {
      console.error("Error uploading media:", error);
      return new Response(JSON.stringify({ error: "Internal server error" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  },
});
