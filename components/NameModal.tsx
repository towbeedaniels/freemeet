"use client";

import { useState } from "react";

interface NameModalProps {
  onSubmit: (name: string, passcode?: string) => void;
  mode: "create" | "join";
  isHost?: boolean;
  locked?: boolean;
  error?: string | null;
  busy?: boolean;
}

export default function NameModal({
  onSubmit,
  mode,
  isHost,
  locked,
  error,
  busy,
}: NameModalProps) {
  const [name, setName] = useState("");
  const [passcode, setPasscode] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed) {
      onSubmit(trimmed, locked ? passcode.trim() : undefined);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171330]/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-[var(--background)] p-8 shadow-2xl">
        <div className="mb-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)]">
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            {mode === "create" ? "You're hosting!" : "Join the meeting"}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {isHost
              ? "This is your meeting room. Enter your name to get started."
              : locked
                ? "This meeting is locked. Enter the passcode and your name to join."
                : "Enter your name to join. No account needed."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {locked && (
            <>
              <label
                htmlFor="passcode"
                className="mb-2 block text-sm font-medium text-[var(--muted)]"
              >
                Passcode
              </label>
              <input
                id="passcode"
                type="text"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter the meeting passcode"
                autoFocus
                maxLength={20}
                className="mb-4 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-lg outline-none transition-colors focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
              />
            </>
          )}

          <label
            htmlFor="display-name"
            className="mb-2 block text-sm font-medium text-[var(--muted)]"
          >
            Your display name
          </label>
          <input
            id="display-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex Rivera"
            autoFocus={!locked}
            maxLength={40}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-lg outline-none transition-colors focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
          />

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!name.trim() || (locked && !passcode.trim()) || busy}
            className="mt-6 w-full rounded-xl bg-[var(--accent)] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy
              ? "Joining…"
              : mode === "create"
                ? "Start Meeting"
                : "Join Meeting"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-[var(--muted)]">
          {locked
            ? "FreeMeet will then ask for camera & microphone access."
            : "FreeMeet will ask for camera & microphone access."}
        </p>
      </div>
    </div>
  );
}