export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (typeof message !== "string" || !message.trim()) {
      return Response.json(
        { error: "Message cannot be empty." },
        { status: 400 }
      );
    }

    return Response.json({
      reply: `You said: ${message.trim()}`,
    });
  } catch {
    return Response.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }
}
