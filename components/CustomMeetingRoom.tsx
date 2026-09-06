"use client";

import {
  TrackLoop,
  useTracks,
  useParticipants,
  useLocalParticipant,
  useDataChannel,
  useRoomContext,
  isTrackReference,
} from "@livekit/components-react";
import { ParticipantEvent, RoomEvent, Track, TrackPublication } from "livekit-client";
import type { SourcesArray, TrackReferenceOrPlaceholder } from "@livekit/components-core";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ControlBar from "./ControlBar";
import ChatPanel from "./ChatPanel";
import ParticipantPanel from "./ParticipantPanel";
import MeetingTile from "./MeetingTile";
import PasscodeModal from "./PasscodeModal";
import { ToastProvider, useToast } from "./Toast";
import { useRoomChat } from "@/lib/useRoomChat";

interface CustomMeetingRoomProps {
  roomName: string;
}

function gridColsFor(count: number) {
  if (count <= 1) return 1;
  if (count <= 4) return 2;
  return Math.ceil(Math.sqrt(count));
}

function MeetingContent({ roomName }: CustomMeetingRoomProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showPasscode, setShowPasscode] = useState(false);
  const [roomLocked, setRoomLocked] = useState(false);
  const [hostIdentity, setHostIdentity] = useState<string | null>(null);
  const [pinnedIdentity, setPinnedIdentity] = useState<string | null>(null);
  const [reaction, setReaction] = useState<{ identity: string; key: number } | null>(null);

  const reactionCounter = useRef(0);
  const lastReactionAt = useRef<Record<string, number>>({});
  const selfMicToggleAt = useRef(0);
  const userInitiatedLeave = useRef(false);

  const { localParticipant } = useLocalParticipant();
  const room = useRoomContext();
  const participants = useParticipants();
  const { messages, unreadCount, sendMessage, clearUnread } = useRoomChat();

  // Single, atomic snapshot: camera (with placeholders so camera-off
  // participants still show a tile) + active screen shares only. Audio tracks
  // are excluded so each participant appears exactly once.
  const tracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: true },
    Track.Source.ScreenShare,
  ] as SourcesArray);

  const screenShareTracks = useMemo(
    () => tracks.filter((t) => isTrackReference(t) && t.source === Track.Source.ScreenShare),
    [tracks]
  );

  // Collapse tracks into ONE tile per participant (in room order). If a
  // participant is sharing their screen, their screen replaces their camera —
  // a sharer never appears as two tiles.
  const tilesByParticipant = useMemo(() => {
    const shareByIdentity = new Map<string, TrackReferenceOrPlaceholder>();
    const cameraByIdentity = new Map<string, TrackReferenceOrPlaceholder>();
    for (const t of tracks) {
      if (isTrackReference(t) && t.source === Track.Source.ScreenShare) {
        if (!shareByIdentity.has(t.participant.identity)) {
          shareByIdentity.set(t.participant.identity, t);
        }
      } else {
        cameraByIdentity.set(t.participant.identity, t);
      }
    }
    return participants
      .map((p) => shareByIdentity.get(p.identity) ?? cameraByIdentity.get(p.identity))
      .filter((t): t is TrackReferenceOrPlaceholder => Boolean(t));
  }, [tracks, participants]);

  const isHost = hostIdentity !== null && localParticipant.identity === hostIdentity;

  // ── Reactions ────────────────────────────────────────────────
  const { send: sendReactionData } = useDataChannel("reaction", (msg) => {
    const from = msg.from?.identity;
    if (!from) return;
    const last = lastReactionAt.current[from] ?? 0;
    if (performance.now() - last < 800) return;
    lastReactionAt.current[from] = performance.now();
    setReaction({ identity: from, key: ++reactionCounter.current });
  });

  function sendReaction() {
    lastReactionAt.current[localParticipant.identity] = performance.now();
    setReaction({ identity: localParticipant.identity, key: ++reactionCounter.current });
    sendReactionData(new TextEncoder().encode("like"), {
      topic: "reaction",
      reliable: true,
    }).catch(() => {});
  }

  useEffect(() => {
    if (!reaction) return;
    const t = setTimeout(() => setReaction(null), 2600);
    return () => clearTimeout(t);
  }, [reaction]);

  // ── Pin / spotlight ──────────────────────────────────────────
  const activeShare = screenShareTracks[0] ?? null;

  const pinnedRef = useMemo(() => {
    if (!pinnedIdentity) return null;
    return (
      tilesByParticipant.find((t) => t.participant.identity === pinnedIdentity) ?? null
    );
  }, [tilesByParticipant, pinnedIdentity]);

  // While anyone is sharing, their screen owns the main stage. Otherwise a
  // manually pinned participant takes it.
  const mainTile = activeShare ?? pinnedRef;
  const stripTiles = useMemo(() => {
    if (!mainTile) return tilesByParticipant;
    return tilesByParticipant.filter((t) => t !== mainTile);
  }, [tilesByParticipant, mainTile]);

  function togglePin(identity: string) {
    setPinnedIdentity((prev) => (prev === identity ? null : identity));
  }

  // ── Detect lock state + the host from the room API ───────────
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/room?roomName=${encodeURIComponent(roomName)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && !cancelled) {
          setRoomLocked(Boolean(data.locked));
          if (data.hostIdentity) setHostIdentity(data.hostIdentity);
        }
      })
      .catch(() => {
        // ignore, room state will refresh on next action
      });
    return () => {
      cancelled = true;
    };
  }, [roomName]);

  // ── Notify the guest when the host mutes them ────────────────
  useEffect(() => {
    const onTrackMuted = (pub: TrackPublication) => {
      if (pub.source !== Track.Source.Microphone) return;
      if (performance.now() - selfMicToggleAt.current < 700) return;
      showToast("info", "The host muted you");
      localParticipant.setMicrophoneEnabled(false).catch(() => {});
    };
    localParticipant.on(ParticipantEvent.TrackMuted, onTrackMuted);
    return () => {
      localParticipant.off(ParticipantEvent.TrackMuted, onTrackMuted);
    };
  }, [localParticipant, showToast]);

  // ── Detect the host kicking this participant out ─────────────
  useEffect(() => {
    const onDisconnected = () => {
      if (userInitiatedLeave.current) return;
      router.replace("/left?reason=kicked");
    };
    room.on(RoomEvent.Disconnected, onDisconnected);
    return () => {
      room.off(RoomEvent.Disconnected, onDisconnected);
    };
  }, [room, router]);

  const roomUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}`
      : "";

  const copyLink = useCallback(() => {
    if (!roomUrl) return;
    navigator.clipboard.writeText(roomUrl).then(() => {
      showToast("success", "Link copied to clipboard");
    });
  }, [roomUrl, showToast]);

  function shareLink() {
    if (!roomUrl || typeof navigator === "undefined") return;
    if (navigator.share) {
      navigator.share({
        title: "Join my FreeMeet meeting",
        text: "Join my meeting on FreeMeet",
        url: roomUrl,
      }).catch(() => {});
    } else {
      copyLink();
    }
  }

  function onUserMicToggle() {
    selfMicToggleAt.current = performance.now();
  }

  const flipCamera = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cameras = devices.filter((d) => d.kind === "videoinput");
      if (cameras.length < 2) {
        showToast("info", "No other camera available on this device");
        return;
      }
      const current = room.getActiveDevice("videoinput");
      const idx = Math.max(
        cameras.findIndex((c) => c.deviceId === current),
        0
      );
      const next = cameras[(idx + 1) % cameras.length];
      const ok = await room.switchActiveDevice("videoinput", next.deviceId);
      if (!ok) showToast("error", "Could not switch camera");
    } catch {
      showToast("error", "Could not switch camera");
    }
  }, [room, showToast]);

  function openChat() {
    clearUnread();
    setShowChat(true);
  }

  function closeChat() {
    setShowChat(false);
  }

  function leaveRoom() {
    userInitiatedLeave.current = true;
    router.replace("/left");
  }

  const screenShareActive = screenShareTracks.length > 0;
  const cols = mainTile ? 1 : gridColsFor(tilesByParticipant.length);

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-room-bg text-white">
      {/* soft twilight glows */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/4 h-[30rem] w-[30rem] rounded-full bg-[#6C5CE7]/25 blur-[130px]"></div>
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-[#F06A93]/20 blur-[120px]"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#120D28]/40"></div>
      </div>

      <div className="relative z-10 flex flex-1 overflow-hidden">
        <div className="relative flex-1 overflow-hidden">
          <div className="absolute inset-0 p-2">
            {mainTile ? (
              <div className="flex h-full w-full flex-col gap-2">
                <div className="min-h-0 flex-1 overflow-hidden rounded-2xl">
                  <TrackLoop tracks={[mainTile]}>
                    <MeetingTile
                      pinnedIdentity={pinnedIdentity}
                      onTogglePin={togglePin}
                      reaction={reaction}
                    />
                  </TrackLoop>
                </div>
                {stripTiles.length > 0 && (
                  <div className="h-24 shrink-0">
                    <div className="grid h-full grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                      <TrackLoop tracks={stripTiles}>
                        <MeetingTile
                          pinnedIdentity={pinnedIdentity}
                          onTogglePin={togglePin}
                          reaction={reaction}
                        />
                      </TrackLoop>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                className="grid h-full w-full gap-2"
                style={{
                  gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                  gridAutoRows: "minmax(0, 1fr)",
                }}
              >
                <TrackLoop tracks={tilesByParticipant}>
                  <MeetingTile
                    pinnedIdentity={pinnedIdentity}
                    onTogglePin={togglePin}
                    reaction={reaction}
                  />
                </TrackLoop>
              </div>
            )}
          </div>

          {screenShareActive && (
            <div className="absolute left-4 top-4 flex items-center gap-2 rounded-lg bg-[#E5484D]/90 px-3 py-1.5 text-sm font-medium backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white"></span>
              Screen sharing in progress
            </div>
          )}

          <button
            onClick={copyLink}
            className="absolute right-4 top-4 flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur transition-colors hover:bg-white/20"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
            </svg>
            Copy link
          </button>
        </div>

        {showParticipants && (
          <ParticipantPanel
            participants={participants.map((p) => ({
              identity: p.identity,
              name: p.name || p.identity,
              isLocal: p.isLocal,
              isHost: hostIdentity !== null && p.identity === hostIdentity,
              isSpeaking: p.isSpeaking,
              microphoneSid: p
                .getTrackPublications()
                .find((pub) => pub.source === Track.Source.Microphone)?.trackSid,
            }))}
            isHost={isHost}
            roomName={roomName}
            onClose={() => setShowParticipants(false)}
            onAction={(action, targetIdentity, trackSid) =>
              performHostAction(roomName, localParticipant.identity, action, targetIdentity, trackSid)
            }
          />
        )}

        {showChat && <ChatPanel onClose={closeChat} messages={messages} onSend={sendMessage} />}
      </div>

      <div className="relative z-10 shrink-0">
        <ControlBar
          onChat={showChat ? closeChat : openChat}
          chatOpen={showChat}
          chatUnread={unreadCount}
          onParticipants={showParticipants ? () => setShowParticipants(false) : () => setShowParticipants(true)}
          participantsOpen={showParticipants}
          onShare={shareLink}
          onLeave={leaveRoom}
          onReact={sendReaction}
          onUserMicToggle={onUserMicToggle}
          onFlipCamera={flipCamera}
          participantCount={participants.length}
          isHost={isHost}
          roomLocked={roomLocked}
          onToggleLock={() => setShowPasscode(true)}
        />
      </div>

      {showPasscode && (
        <PasscodeModal
          roomName={roomName}
          roomLocked={roomLocked}
          isHost={isHost}
          identity={localParticipant.identity}
          onClose={() => setShowPasscode(false)}
          onLockedChange={(locked) => {
            setRoomLocked(locked);
            setShowPasscode(false);
            showToast(
              "success",
              locked ? "Room locked. Joiners need the passcode." : "Room unlocked."
            );
          }}
        />
      )}
    </div>
  );
}

async function performHostAction(
  roomName: string,
  hostIdentity: string,
  action: "mute" | "kick",
  targetIdentity: string,
  trackSid?: string
) {
  const res = await fetch("/api/participant", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action,
      roomName,
      identity: hostIdentity,
      targetIdentity,
      trackSid,
    }),
  });
  return res.ok;
}

export default function CustomMeetingRoom(props: CustomMeetingRoomProps) {
  return (
    <ToastProvider>
      <MeetingContent {...props} />
    </ToastProvider>
  );
}