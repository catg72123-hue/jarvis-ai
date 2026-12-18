
export default async (req) => {
  const headers = {
    "Content-Type": "application/json"
  };

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405, headers }
    );
  }

  try {
    const { message } = await req.json();

    if (!message || typeof message !== "string") {
      throw new Error("Skriv en besked først.");
    }

    const token = process.env.CLOUDFLARE_API_TOKEN;
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;

    if (!token) throw new Error("Cloudflare API-token mangler.");
    if (!accountId) throw new Error("Cloudflare Account ID mangler.");

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3.1-8b-instruct`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [
            {
              role: "system",
              content: "Du er JARVIS, en intelligent personlig AI-assistent inspireret af Iron Man. Du taler altid dansk, kalder brugeren Svend og svarer naturligt, venligt og præcist."
            },
            {
              role: "user",
              content: message
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      console.error("Cloudflare fejl:", data);
      throw new Error(
        data.errors?.map(e => e.message).join(", ") ||
        "Cloudflare kunne ikke svare."
      );
    }

    const reply = data.result?.response;

    if (!reply) {
      throw new Error("JARVIS modtog ikke noget svar.");
    }

    return new Response(
      JSON.stringify({ reply }),
      { status: 200, headers }
    );

  } catch (error) {
    console.error("JARVIS fejl:", error);

    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers }
    );
  }
};
