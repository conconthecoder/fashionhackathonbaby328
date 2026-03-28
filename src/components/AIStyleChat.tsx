"use client";

import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { generateId } from "@/lib/utils";
import type { ChatMessage, StyleDNA } from "@/types";

interface AIStyleChatProps {
  styleDNA?: StyleDNA;
}

const STARTERS = [
  "What cut works for my proportions?",
  "What's more formal for my profile?",
  "Colors that complement my coloring?",
  "How to dress this for an interview?",
];

export default function AIStyleChat({ styleDNA }: AIStyleChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: generateId(),
      role: "assistant",
      content: styleDNA
        ? `Style DNA loaded. ${styleDNA.headline} — ${styleDNA.vibeProfile.vibeWords.join(", ")}. Ask me anything.`
        : "Ask me anything about fit, style, or what works for your body.",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { id: generateId(), role: "user", content: text.trim(), timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const assistantMsg: ChatMessage = { id: generateId(), role: "assistant", content: "", timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, assistantMsg]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })),
          styleDNA,
        }),
      });

      if (!response.ok || !response.body) throw new Error();

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value).split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                accumulated += parsed.text;
                setMessages((prev) => prev.map((m) => m.id === assistantMsg.id ? { ...m, content: accumulated } : m));
              }
            } catch { /* skip */ }
          }
        }
      }
    } catch {
      setMessages((prev) => prev.map((m) =>
        m.id === assistantMsg.id ? { ...m, content: "Connection error. Try again." } : m
      ));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full border border-white/[0.05] bg-[#080808]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-0">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed border ${
              msg.role === "user"
                ? "border-white/10 bg-white/[0.03] text-white/70"
                : "border-transparent text-white/45"
            }`}>
              {msg.content ? (
                <p className="whitespace-pre-wrap">{msg.content}</p>
              ) : (
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-1 h-1 bg-white/20 rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Starters */}
      {messages.length <= 1 && (
        <div className="px-5 pb-3 flex flex-wrap gap-1.5">
          {STARTERS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => sendMessage(prompt)}
              className="text-[11px] px-3 py-1.5 border border-white/[0.07] text-white/30 hover:border-white/20 hover:text-white/55 transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="border-t border-white/[0.05] p-4">
        <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about fit, style, brands..."
            className="flex-1 bg-transparent border border-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-white/25 transition-colors"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-10 h-10 flex items-center justify-center border border-white/10 text-white/40 hover:border-white/25 hover:text-white/70 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={13} />
          </button>
        </form>
      </div>
    </div>
  );
}
