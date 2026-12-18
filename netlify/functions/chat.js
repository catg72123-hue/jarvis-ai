
export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const { message } = await req.json();

    if (!message) {
      return new Response(JSON.stringify({
        error: "Du har ikke skrevet en besked."
      }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      throw new Error("GROQ_API_KEY mangler i Netlify.");
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          messages: [
            {
              role: "system",
              content: "Du er JARVIS, en intelligent personlig AI-assistent. Du taler altid dansk, kalder brugeren Svend og svarer naturligt, venligt og hjælpsomt. Giv korte og præcise svar."
            },
            {
              role: "user",
              content: message
            }
          ],
          temperature: 0.7,
          max_tokens: 1000
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq fejl:", data);

      return new Response(JSON.stringify({
        error: data.error?.message || "Groq AI kunne ikke svare."
      }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({
      reply: data.choices[0].message.content
    }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    console.error("JARVIS fejl:", error);

    return new Response(JSON.stringify({
      error: error.message || "Ukendt AI-fejl."
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
