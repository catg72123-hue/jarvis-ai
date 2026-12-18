
export default async (req) => {
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Forkert metode." }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const { message } = await req.json();

    if (!message || typeof message !== "string") {
      return new Response(
        JSON.stringify({ error: "Skriv en besked først." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error("OPENAI_API_KEY mangler i Netlify.");
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        instructions: `
Du er JARVIS, en avanceret personlig AI-assistent inspireret af Iron Man.
- Tal altid dansk.
- Kald brugeren Svend.
- Vær intelligent, naturlig, venlig og hjælpsom.
- Svar kort og præcist.
- Forstå almindeligt dansk og følg brugerens instruktioner.
- Lad være med at påstå, at du kan udføre handlinger, du ikke har adgang til.
        `,
        input: message,
        max_output_tokens: 1000
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenAI API-fejl:", data);
      throw new Error(
        data.error?.message || `OpenAI-fejl (${response.status}).`
      );
    }

    const reply = data.output
      ?.flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    if (!reply) {
      throw new Error("JARVIS modtog ikke et svar.");
    }

    return new Response(
      JSON.stringify({ reply }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("JARVIS-fejl:", error);

    return new Response(
      JSON.stringify({
        error: error.message || "Der opstod en ukendt fejl."
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
