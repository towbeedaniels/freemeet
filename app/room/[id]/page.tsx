"use client";

import { useEffect, useRef, useState } from "react";
import NameModal from "@/components/NameModal";
import MeetingRoom from "@/components/MeetingRoom";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { getOrCreateIdentity } from "@/lib/utils";

function RoomPageContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const roomId = params?.id ?? "";
  const isNew = searchParams.get("new") === "1";

  const [displayName, setDisplayName] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [roomLocked, setRoomLocked] = useState(false);
  const [lockingChecked, setLockingChecked] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const identityRef = useRef<string | null>(null);

  // Load whether the room is locked so we can ask for a passcode.
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/room?roomName=${encodeURIComponent(roomId)}`)
      .then((res) => (res.ok ? res.json() : { locked: false }))
      .then((data) => {
        if (!cancelled) {
          setRoomLocked(Boolean(data.locked));
          setLockingChecked(true);
        }
      })
      .catch(() => {
        if (!cancelled) setLockingChecked(true);
      });
    return () => {
      cancelled = true;
    };
  }, [roomId]);

  async function handleNameSubmitted(name: string, passcode?: string) {
    setBusy(true);
    setFormError(null);
    try {
      if (!identityRef.current) {
        identityRef.current = getOrCreateIdentity();
      }
      const res = await fetch("/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomName: roomId,
          participantName: name,
          identity: identityRef.current,
          passcode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 403) {
          setFormError(
            "That passcode isn't right. Ask the host for the meeting passcode."
          );
        } else {
          setFormError(data.error || "Failed to join the meeting.");
        }
        setBusy(false);
        return;
      }
      setDisplayName(name);
      setToken(data.token);
      setBusy(false);
    } catch {
      setFormError("Could not connect. Please check your connection.");
      setBusy(false);
    }
  }

  // Not locked yet, or API didn't respond — don't block on it.
  if (lockingChecked && !displayName) {
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <NameModal
          onSubmit={handleNameSubmitted}
          mode={isNew ? "create" : "join"}
          isHost={isNew}
          locked={roomLocked}
          error={formError}
          busy={busy}
        />
      </div>
    );
  }

  if (displayName && !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-room-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-[#8B7CF6]"></div>
          <p className="text-sm text-[#A99FC6]">Connecting&hellip;</p>
        </div>
      </div>
    );
  }

  if (displayName && token) {
    return <MeetingRoom roomName={roomId} token={token} />;
  }

// Wait for lock status before showing the modal.
  return (
    <div className="flex min-h-screen items-center justify-center bg-room-bg">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[var(--border)] border-t-[var(--accent)]"></div>
    </div>
  );
}

export default function RoomPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-room-bg">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-[#8B7CF6]"></div>
        </div>
      }
    >
      <RoomPageContent />
    </Suspense>
  );
}