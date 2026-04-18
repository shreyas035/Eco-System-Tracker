import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { travelKg, electricityKg, totalKg } = body;

    const prompt = `
User carbon footprint:
Travel: ${travelKg} kg
Electricity: ${electricityKg} kg
Total: ${totalKg} kg

Give 3 suggestions to reduce carbon footprint.
Return JSON only.
`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "EcoTrack"
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a sustainability expert." },
          { role: "user", content: prompt }
        ]
      })
    });

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { recommendations: [] };
    }

    return NextResponse.json(parsed);

  } catch (err) {
    console.error(err);
    return NextResponse.json({ recommendations: [] });
  }
}