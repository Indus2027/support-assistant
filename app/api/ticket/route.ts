import { z } from "zod";
import { ai, MODEL } from "@/lib/ai";

const ticketSchema = z.object({
  category: z.enum(["order", "return", "product", "other"]),
  urgent: z.boolean(),
  summary: z.string().describe("One short sentence"),
  orderId: z.string().nullable().describe("Order number, or null if not given"),
  language: z.enum(["English", "Urdu", "Roman Urdu", "other"]),
  phone: z.string().nullable().describe("Phone number, or null if not given"),
});

export async function POST(request: Request) {
  const { message } = await request.json();

  if (typeof message !== "string" || !message.trim()) {
    return Response.json(
      { error: "Please send a message." },
      { status: 400 }
    );
  }

  const interaction = await ai.interactions.create({
    model: MODEL,
    system_instruction: `
Turn the customer's message into a support ticket.
Identify the message language accurately.
Extract the phone number and order number only when explicitly provided.
If either is missing, return null. Never invent information.
Set urgent to true only when the message indicates an urgent problem.
`,
    input: message,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: z.toJSONSchema(ticketSchema),
    },
  });

  let data: unknown = null;

  try {
    data = JSON.parse(interaction.output_text ?? "");
  } catch {
    // Invalid JSON will be rejected by safeParse.
  }

  const ticket = ticketSchema.safeParse(data);

  if (!ticket.success) {
    return Response.json(
      { error: "Could not read that message." },
      { status: 502 }
    );
  }

  return Response.json(ticket.data);
}
