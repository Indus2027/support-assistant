import { ai, MODEL } from "@/lib/ai";
import { SYSTEM_PROMPT } from "@/lib/prompt";

export async function POST(request: Request) {
  const { message, conversationId } = await request.json();

  const interaction = await ai.interactions.create({
    model: MODEL,
    system_instruction: SYSTEM_PROMPT,
    input: message,
    previous_interaction_id: conversationId,
  });

  return Response.json({
    reply: interaction.output_text,
    conversationId: interaction.id,
  });
}
