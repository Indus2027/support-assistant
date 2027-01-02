"use client";

import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  text: string;
};

type Ticket = {
  category: "course" | "enrollment" | "technical" | "other";
  urgent: boolean;
  summary: string;
  studentId: string | null;
};

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [conversationId, setConversationId] = useState<string>();
  const [lastUserMessage, setLastUserMessage] = useState("");
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [ticketBusy, setTicketBusy] = useState(false);
  const [ticketError, setTicketError] = useState("");

  function addToReply(more: string) {
    setMessages((old) => {
      const last = old[old.length - 1];

      return [
        ...old.slice(0, -1),
        { ...last, text: last.text + more },
      ];
    });
  }

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = text.trim();
    if (!message || busy) return;

    setText("");
    setBusy(true);
    setTicket(null);
    setTicketError("");
    setLastUserMessage(message);

    setMessages((old) => [
      ...old,
      { role: "user", text: message },
      { role: "assistant", text: "" },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, conversationId }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Request failed");
      }

      const reader = response.body
        .pipeThrough(new TextDecoderStream())
        .getReader();

      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;

          const part = JSON.parse(line);

          if (part.type === "text") addToReply(part.text);
          if (part.type === "error") throw new Error(part.message);

          if (part.type === "done") {
            setConversationId(part.conversationId);
          }
        }
      }

      if (buffer.trim()) {
        const part = JSON.parse(buffer);

        if (part.type === "text") addToReply(part.text);
        if (part.type === "error") throw new Error(part.message);

        if (part.type === "done") {
          setConversationId(part.conversationId);
        }
      }
    } catch (error) {
      console.error("Chat frontend error:", error);

      const errorMessage =
        error instanceof Error && error.message === "Request failed"
          ? "Could not reach the server. Please try again."
          : error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.";

      setMessages((old) => [
        ...old.slice(0, -1),
        { role: "assistant", text: errorMessage },
      ]);
    } finally {
      setBusy(false);
    }
  }

  async function generateTicket() {
    if (!lastUserMessage || ticketBusy) return;

    setTicketBusy(true);
    setTicketError("");
    setTicket(null);

    try {
      const response = await fetch("/api/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: lastUserMessage }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not generate the ticket.");
      }

      setTicket(data as Ticket);
    } catch (error) {
      console.error("Ticket frontend error:", error);

      setTicketError(
        error instanceof Error
          ? error.message
          : "Could not generate the ticket. Please try again."
      );
    } finally {
      setTicketBusy(false);
    }
  }

  function newChat() {
    if (busy || ticketBusy) return;

    setMessages([]);
    setText("");
    setConversationId(undefined);
    setLastUserMessage("");
    setTicket(null);
    setTicketError("");
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <section className="mx-auto flex min-h-[75vh] max-w-2xl flex-col rounded-2xl bg-white p-6 shadow-lg">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Excel Academy Support
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              How can we help you today?
            </p>
          </div>

          <button
            type="button"
            onClick={newChat}
            disabled={busy || ticketBusy}
            className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            New Chat
          </button>
        </header>

        <div
          className="flex-1 space-y-4 overflow-y-auto py-6"
          aria-live="polite"
        >
          {messages.length === 0 && (
            <p className="text-center text-slate-400">
              Send a message to start chatting.
            </p>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`rounded-xl p-3 ${
                message.role === "user"
                  ? "ml-auto max-w-[85%] bg-blue-600 text-white"
                  : "mr-auto max-w-[85%] bg-slate-100 text-slate-800"
              }`}
            >
              <p className="mb-1 text-xs font-semibold">
                {message.role === "user" ? "You" : "Assistant"}
              </p>
              <p className="whitespace-pre-wrap">
                {message.text || (busy ? "..." : "")}
              </p>
            </div>
          ))}
        </div>

        <form onSubmit={send} className="flex gap-2 border-t pt-4">
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-label="Your message"
            placeholder="Type your message..."
            disabled={busy || ticketBusy}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={busy || ticketBusy || !text.trim()}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {busy ? "Sending..." : "Send"}
          </button>
        </form>


        {lastUserMessage && !busy && (
          <div className="mt-4 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={generateTicket}
              disabled={ticketBusy}
              className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {ticketBusy ? "Generating Ticket..." : "Generate Support Ticket"}
            </button>

            {ticketError && (
              <div className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                <p>{ticketError}</p>
                <button
                  type="button"
                  onClick={generateTicket}
                  disabled={ticketBusy}
                  className="mt-2 font-semibold underline"
                >
                  Retry
                </button>
              </div>
            )}

            {ticket && (
              <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-slate-800">
                <h2 className="mb-3 text-lg font-bold">
                  Support Ticket
                </h2>

                <p><strong>Category:</strong> {ticket.category}</p>
                <p>
                  <strong>Urgent:</strong>{" "}
                  {ticket.urgent ? "Yes" : "No"}
                </p>
                <p><strong>Summary:</strong> {ticket.summary}</p>
                <p>
                  <strong>Student ID:</strong>{" "}
                  {ticket.studentId ?? "Not provided"}
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
