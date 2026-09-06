"use client";

import { useState } from "react";
import { useToast } from "./Toast";
import { avatarGradientFor, initialsFor } from "@/lib/colors";

interface Participant {
  identity: string;
  name: string;
  isLocal: boolean;
  isHost: boolean;
  isSpeaking: boolean;
  microphoneSid?: string;
}

interface ParticipantPanelProps {
  participants: Participant[];
  isHost: boolean;
  roomName: string;
  onClose: () => void;
  onAction: (
    action: "mute" | "kick",
    targetIdentity: string,
    trackSid?: string
  ) => Promise<boolean>;
}

export default function ParticipantPanel({
  participants,
  isHost,
  roomName,
  onClose,
  onAction,
}: ParticipantPanelProps) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState<string | null>(null);

  async function handleMute(p: Participant) {
    if (!p.microphoneSid) {
      showToast("info", `${p.name} isn't on the call audio`);
      return;
    }
    setBusy(p.identity);
    const ok = await onAction("mute", p.identity, p.microphoneSid);
    setBusy(null);
    if (ok) {
      showToast("success", `Microphone muted for ${p.name}`);
    } else {
      showToast("error", "Could not mute this participant");
    }
  }

  async function handleKick(p: Participant) {
    setBusy(p.identity);
    const ok = await onAction("kick", p.identity);
    setBusy(null);
    if (ok) {
      showToast("success", `${p.name} was removed from the meeting`);
    } else {
      showToast("error", "Could not remove this participant");
    }
  }

  return (
    <div className="flex w-72 flex-col border-l border-white/10 bg-room-panel/95 backdrop-blur sm:w-80">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
        <h3 className="font-[family-name:var(--font-display)] font-semibold">
          Participants{" "}
          <span className="text-sm font-normal text-gray-400">
            ({participants.length})
          </span>
        </h3>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white"
          title="Close"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {participants.map((p) => (
          <div
            key={p.identity}
            className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/5"
          >
            <div className="relative shrink-0">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white shadow-lg shadow-black/20"
                style={avatarGradientFor(p.identity)}
              >
                {initialsFor(p.name)}
              </div>
              {p.isSpeaking && (
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 rounded-full border-2 border-[#171330] bg-[#2FD39B]"></span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {p.name}
                {p.isLocal && (
                  <span className="ml-1 text-xs text-gray-400">(you)</span>
                )}
              </p>
              <p className="text-[11px] text-gray-500">
                {p.isHost ? "Host" : "Participant"}
              </p>
            </div>
            {isHost && !p.isLocal && (
              <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={() => handleMute(p)}
                  disabled={busy === p.identity}
                  className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
                  title={`Mute ${p.name}`}
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                    <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
                    <line x1="3" y1="3" x2="21" y2="21" />
                  </svg>
                </button>
                <button
                  onClick={() => handleKick(p)}
                  disabled={busy === p.identity}
                  className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-500/20 hover:text-red-400 disabled:opacity-40"
                  title={`Remove ${p.name}`}
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                    <line x1="16" y1="11" x2="22" y2="17" />
                    <line x1="22" y1="11" x2="16" y2="17" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="border-t border-white/10 px-4 py-3">
        <p className="truncate text-xs text-gray-500">
          Room: <span className="text-gray-400">{roomName}</span>
        </p>
      </div>
    </div>
  );
}