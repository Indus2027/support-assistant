import { ai, MODEL } from "@/lib/ai";
import { SYSTEM_PROMPT } from "@/lib/prompt";
import { tools, runTool } from "@/lib/tools";

const MAX_TOOL_ROUNDS = 5;

export async function* runChat(message: string, previousId?: string) {
  let input: string | Array<{
    type: "function_result";
    call_id: string;
    name: string;
    result: string;
    is_error?: boolean;
  }> = message;

  let interactionId = previousId;
  let toolRounds = 0;

  while (true) {
    const stream = await ai.interactions.create({
      model: MODEL,
      system_instruction: SYSTEM_PROMPT,
      input,
      previous_interaction_id: interactionId,
      tools,
      stream: true,
    });

    const functionCalls: Array<{
      index: number;
      id: string;
      name: string;
      argumentsText: string;
    }> = [];

    let completedId: string | undefined;

    for await (const event of stream) {
      if (event.event_type === "error") {
        throw new Error(event.error?.message ?? "The AI stream failed");
      }

      if (
        event.event_type === "step.start" &&
        event.step.type === "function_call"
      ) {
        functionCalls.push({
          index: event.index,
          id: event.step.id,
          name: event.step.name,
          argumentsText: "",
        });
      }

      if (
        event.event_type === "step.delta" &&
        event.delta.type === "arguments_delta"
      ) {
        const call = functionCalls.find(
          (item) => item.index === event.index
        );

        if (call) {
          call.argumentsText += event.delta.arguments ?? "";
        }
      }

      if (event.event_type === "step.delta" && event.delta.type === "text") {
        yield { type: "text" as const, text: event.delta.text };
      }

      if (event.event_type === "interaction.completed") {
        completedId = event.interaction.id;
      }
    }

    if (!completedId) {
      throw new Error("The interaction did not complete");
    }

    interactionId = completedId;

    if (functionCalls.length === 0) {
      yield {
        type: "done" as const,
        conversationId: interactionId,
      };
      return;
    }

    if (toolRounds >= MAX_TOOL_ROUNDS) {
      yield {
        type: "text" as const,
        text: "I could not complete the request within the tool call limit. Please try again.",
      };
      yield {
        type: "done" as const,
        conversationId: interactionId,
      };
      return;
    }

    const results = [];

    for (const call of functionCalls) {
      let args: unknown;

      try {
        args = JSON.parse(call.argumentsText || "{}");
      } catch {
        args = {};
      }

      const result = await runTool(call.name, args);
      const isError =
        typeof result === "object" &&
        result !== null &&
        "error" in result;

      results.push({
        type: "function_result" as const,
        call_id: call.id,
        name: call.name,
        result: JSON.stringify(result),
        is_error: isError,
      });
    }

    input = results;
    toolRounds++;
  }
}
