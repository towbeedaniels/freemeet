"use client";

import { useTrackRefContext } from "@livekit/components-react";
import VideoTile from "./VideoTile";

interface MeetingTileProps {
  pinnedIdentity: string | null;
  onTogglePin: (identity: string) => void;
  reaction: { identity: string; key: number } | null;
}

export default function MeetingTile({
  pinnedIdentity,
  onTogglePin,
  reaction,
}: MeetingTileProps) {
  const trackRef = useTrackRefContext();
  const identity = trackRef.participant.identity;
  const pinned = pinnedIdentity === identity;
  const activeReactionKey =
    reaction?.identity === identity ? reaction.key : undefined;

  return (
    <div
      className={`relative h-full w-full cursor-pointer overflow-hidden rounded-2xl ${
        pinned
          ? "ring-2 ring-[#8B7CF6] ring-offset-2 ring-offset-[#171330]"
          : "ring-1 ring-white/5 transition-shadow hover:ring-2 hover:ring-[#8B7CF6]/50"
      }`}
      onClick={() => onTogglePin(identity)}
      title={pinned ? "Click to stop spotlighting" : "Click to spotlight this person"}
    >
      <VideoTile />
      {activeReactionKey !== undefined && (
        <div
          key={activeReactionKey}
          className="pointer-events-none absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-2xl shadow-xl shadow-black/30"
          style={{ animation: "fm-pop 0.6s ease-out" }}
        >
          👍
        </div>
      )}
    </div>
  );
}