import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const VALID_CATEGORIES = ["organic", "plastic", "paper", "glass-metal", "hazardous"];

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { item, imageHint } = await req.json();
    const query = (item || imageHint || "").trim();

    if (!query) {
      return new Response(
        JSON.stringify({ error: "No item name provided" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const apiKey = Deno.env.get("NVIDIA_API_KEY") ||
      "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";
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "AI service not configured", fallback: true }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const systemPrompt = `You are a waste segregation assistant for Nepali urban households. Classify the given waste item into exactly one of these categories:
- organic: food scraps, peels, vegetable waste, compostable items
- plastic: plastic bottles, pouches, bags, wrappers, polythene
- paper: newspaper, cardboard, paper, books, magazines
- glass-metal: glass jars, bottles, cans, tin, aluminum, steel
- hazardous: batteries, e-waste, electronics, chemicals, medicine, paint, bulbs

Respond with ONLY a JSON object in this exact format:
{"category":"<one of the five>","item":"<cleaned item name>","confidence":<number 50-99>,"instruction":"<one sentence disposal instruction>"} with NO extra text, NO markdown, NO thinking. NEVER wrap in backticks.`;

    const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "nvidia/llama-3.1-nemotron-nano-8b-v1:free",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Classify this waste item: "${query}"` },
        ],
        temperature: 0.3,
        top_p: 0.9,
        max_tokens: 256,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("NVIDIA API error:", response.status, errText);
      return new Response(
        JSON.stringify({ error: "AI classification failed", fallback: true }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content || "";

    let parsed: { category: string; item: string; confidence: number; instruction: string };

    // Strip any markdown fences the model may have added
    const cleaned = rawContent.replace(/```json/gi, "").replace(/```/g, "").trim();
    parsed = JSON.parse(cleaned);

    if (!VALID_CATEGORIES.includes(parsed.category)) {
      return new Response(
        JSON.stringify({ error: "Invalid category from AI", fallback: true }),
        { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        category: parsed.category,
        item: parsed.item || query,
        confidence: Math.min(99, Math.max(50, Math.round(parsed.confidence || 85))),
        instruction: parsed.instruction || "",
        source: "ai",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    console.error("Edge function error:", err);
    return new Response(
      JSON.stringify({ error: "Internal error", fallback: true }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
