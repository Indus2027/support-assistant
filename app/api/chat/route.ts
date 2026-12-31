import { ai, MODEL } from "@/lib/ai";

export async function POST(request: Request) {
  const { message } = await request.json();

  const interaction = await ai.interactions.create({
    model: MODEL,
    input: message,
  });

  return Response.json({ reply: interaction.output_text });
}
