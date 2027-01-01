import { z } from "zod";
import { runChat } from "@/lib/chat";

const bodySchema = z.object({
  message: z.string().trim().min(1).max(4000),
  conversationId: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  const body = bodySchema.safeParse(
    await request.json().catch(() => null)
  );

  if (!body.success) {
    return Response.json(
      { error: "Please type a message." },
      { status: 400 }
    );
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: unknown) => {
        controller.enqueue(
          encoder.encode(JSON.stringify(data) + "\n")
        );
      };

      try {
        for await (const part of runChat(
          body.data.message,
          body.data.conversationId
        )) {
          send(part);
        }
      } catch (error) {
        console.error(error);
        send({
          type: "error",
          message: "Something went wrong. Please try again.",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
