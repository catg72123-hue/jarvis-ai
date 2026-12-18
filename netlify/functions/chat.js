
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

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error("OPENAI_API_KEY mangler i Netlify.");
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          instructions: "Du er JARVIS, en intelligent personlig AI-assistent. Du taler altid dansk, kalder brugeren Svend og svarer naturligt, venligt og hjælpsomt. Giv korte og præcise svar.",
          input: message,
          max_output_tokens: 1000
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenAI fejl:", data);

      return new Response(JSON.stringify({
        error: data.error?.message || "OpenAI kunne ikke svare."
      }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const reply = data.output
      ?.flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    if (!reply) {
      throw new Error("OpenAI returnerede ikke noget svar.");
    }

    return new Response(JSON.stringify({ reply }), {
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
