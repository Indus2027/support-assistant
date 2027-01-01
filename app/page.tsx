"use client";

import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  text: string;
};

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [conversationId, setConversationId] = useState<string>();

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = text.trim();

    if (!message || busy) return;

    setText("");
    setBusy(true);
    setMessages((old) => [...old, { role: "user", text: message }]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, conversationId }),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const data = await response.json();

      setConversationId(data.conversationId);
      setMessages((old) => [
        ...old,
        { role: "assistant", text: data.reply },
      ]);
    } catch {
      setMessages((old) => [
        ...old,
        {
          role: "assistant",
          text: "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function newChat() {
    if (busy) return;

    setMessages([]);
    setText("");
    setConversationId(undefined);
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <section className="mx-auto flex min-h-[75vh] max-w-2xl flex-col rounded-2xl bg-white p-6 shadow-lg">
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Karachi Gadgets Support
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              How can we help you today?
            </p>
          </div>

          <button
            type="button"
            onClick={newChat}
            disabled={busy}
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
              <p className="whitespace-pre-wrap">{message.text}</p>
            </div>
          ))}

          {busy && (
            <p className="text-sm font-medium text-blue-600">
              Thinking...
            </p>
          )}
        </div>

        <form onSubmit={send} className="flex gap-2 border-t pt-4">
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-label="Your message"
            placeholder="Type your message..."
            disabled={busy}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={busy || !text.trim()}
            className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {busy ? "Sending..." : "Send"}
          </button>
        </form>
      </section>
    </main>
  );
}
