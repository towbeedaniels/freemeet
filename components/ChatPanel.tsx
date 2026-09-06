"use client";

import { useParticipants } from "@livekit/components-react";
import { useEffect, useRef, useState } from "react";
import type { RoomChatMessage } from "@/lib/useRoomChat";

interface ChatPanelProps {
  messages: RoomChatMessage[];
  onSend: (body: string) => void;
  onClose: () => void;
}

export default function ChatPanel({ messages, onSend, onClose }: ChatPanelProps) {
  const participants = useParticipants();
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const participantsByName = new Map(
    participants.map((p) => [p.identity, p.name || p.identity])
  );

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft);
    setDraft("");
  }

  function formatTime(ts: number) {
    return new Date(ts).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="flex h-full w-72 flex-col border-l border-white/10 bg-room-panel/95 backdrop-blur sm:w-80">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
        <h3 className="font-[family-name:var(--font-display)] font-semibold">
          In-call chat
        </h3>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
          title="Close chat"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-xs text-gray-500">
            <svg viewBox="0 0 24 24" className="h-8 w-8 opacity-50" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z" />
            </svg>
            <p>No messages yet.</p>
            <p>Say hello to your participants!</p>
          </div>
        )}

        {messages.map((msg) => {
          if (msg.isSystem) {
            return (
              <div key={msg.id} className="mb-3 flex justify-center">
                <span className="rounded-full bg-white/5 px-3 py-1 text-[11px] italic text-gray-400">
                  {msg.body}
                </span>
              </div>
            );
          }
          return (
            <div
              key={msg.id}
              className={`mb-3 flex ${msg.isLocal ? "justify-end" : "justify-start"}`}
            >
              <div className={`max-w-[85%] ${msg.isLocal ? "flex-row-reverse" : ""}`}>
                <div
                  className={`rounded-2xl px-3.5 py-2 text-sm ${
                    msg.isLocal
                      ? "rounded-br-md bg-[#8B7CF6] text-white"
                      : "rounded-bl-md bg-white/10 text-gray-100"
                  }`}
                >
                  <p className="break-words leading-relaxed">{msg.body}</p>
                </div>
                <div className={`mt-1 flex items-center gap-1.5 px-1 text-[10px] text-gray-500 ${msg.isLocal ? "flex-row-reverse" : ""}`}>
                  <span className="max-w-28 truncate">
                    {msg.isLocal
                      ? "You"
                      : participantsByName.get(msg.senderIdentity) || msg.senderName}
                  </span>
                  <span>· {formatTime(msg.timestamp)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSend} className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 focus-within:border-[#8B7CF6]/60">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message…"
            maxLength={2000}
            className="w-full bg-transparent py-1.5 text-sm text-white outline-none placeholder:text-gray-500"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
            title="Send"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}