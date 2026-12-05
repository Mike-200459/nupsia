import { createAPIFileRoute } from "@tanstack/start/api";

export const Route = createAPIFileRoute("/api/upload-data")({
  POST: async ({ request }) => {
    // Fonction pour générer la signature Cloudinary
    async function generateSignature(
      timestamp: number,
      publicId: string,
      apiSecret: string
    ): Promise<string> {
      const params = `public_id=${publicId}&timestamp=${timestamp}`;
      const encoder = new TextEncoder();
      const data = encoder.encode(params + apiSecret);
      const hashBuffer = await crypto.subtle.digest("SHA-1", data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    }

    try {
      const body = await request.json();
      const { data } = body;

      if (!data) {
        return new Response(JSON.stringify({ error: "Missing data" }), {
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

      // Convertir les données en JSON string
      const jsonString = JSON.stringify(data);
      const blob = new Blob([jsonString], { type: "application/json" });

      // Upload vers Cloudinary comme fichier "raw"
      const timestamp = Math.round(Date.now() / 1000);
      const publicId = "nupsia-data";
      const signature = await generateSignature(timestamp, publicId, apiSecret);

      const formData = new FormData();
      formData.append("file", blob, "data.json");
      formData.append("timestamp", timestamp.toString());
      formData.append("api_key", apiKey);
      formData.append("signature", signature);
      formData.append("public_id", publicId);
      formData.append("resource_type", "raw");

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`,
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
          url: result.secure_url,
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    } catch (error) {
      console.error("Error uploading data:", error);
      return new Response(JSON.stringify({ error: "Internal server error" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  },
});
