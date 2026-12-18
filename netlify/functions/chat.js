
export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", {
      status: 405
    });
  }

  return new Response(JSON.stringify({
    reply: "Goddag Svend. JARVIS AI-forbindelsen er klar til at blive konfigureret."
  }), {
    headers: {
      "Content-Type": "application/json"
    }
  });
};
