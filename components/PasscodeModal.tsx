"use client";

import { useState } from "react";

interface PasscodeModalProps {
  roomName: string;
  roomLocked: boolean;
  isHost: boolean;
  identity: string;
  onClose: () => void;
  onLockedChange: (locked: boolean) => void;
}

export default function PasscodeModal({
  roomName,
  roomLocked,
  isHost,
  identity,
  onClose,
  onLockedChange,
}: PasscodeModalProps) {
  const [passcode, setPasscode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const action = roomLocked ? "unlock" : "lock";
      const res = await fetch("/api/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, roomName, identity, passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        setSaving(false);
        return;
      }
      onLockedChange(data.locked);
    } catch {
      setError("Could not reach the server");
      setSaving(false);
    }
  }

  if (!isHost) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171330]/70 p-4 backdrop-blur-sm">
        <div className="w-full max-w-sm rounded-2xl bg-[var(--background)] p-8 text-center shadow-2xl">
          <p className="text-sm text-[var(--muted)]">
            Only the host can lock or unlock this meeting.
          </p>
          <div className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-[var(--border)]/60 px-3 py-2 text-sm font-medium">
            <span className="text-[var(--foreground)]">{roomName}</span>
            {roomLocked && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">
                🔒 Locked
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="mt-6 w-full rounded-xl bg-[var(--foreground)] px-6 py-3 text-sm font-semibold text-[var(--background)]"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171330]/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl bg-[var(--background)] p-8 shadow-2xl">
        <div className="mb-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)]">
            <svg viewBox="0 0 24 24" className="h-6 w-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
            {roomLocked ? "Unlock the room?" : "Lock the room"}
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {roomLocked
              ? "Anyone with the link can join again without a passcode."
              : "Choose a passcode. New joiners must enter it to enter."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {!roomLocked && (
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
                placeholder="e.g. 4821"
                autoFocus
                maxLength={20}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-lg outline-none transition-colors focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20"
              />
              <p className="mt-2 text-xs text-[var(--muted)]">
                Share the passcode with the people you want inside.
              </p>
            </>
          )}

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--border)]/50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || (!roomLocked && passcode.trim().length < 4)}
              className="flex-1 rounded-xl bg-[var(--foreground)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-colors disabled:opacity-50"
            >
              {saving ? "…" : roomLocked ? "Unlock" : "Lock room"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}