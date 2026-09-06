"use client";

import {
  VideoTrack,
  ParticipantContextIfNeeded,
  useTrackRefContext,
  useIsSpeaking,
  isTrackReference,
} from "@livekit/components-react";
import { Track } from "livekit-client";
import { avatarGradientFor, initialsFor } from "@/lib/colors";
import { useParticipantTrackStates } from "@/lib/useParticipantTrackStates";

export default function VideoTile() {
  const trackRef = useTrackRefContext();
  const participant = trackRef.participant;

  const isLocal = participant.isLocal;
  const isSpeaking = useIsSpeaking(participant);
  const { micEnabled, cameraEnabled } = useParticipantTrackStates(participant);

  const name = participant.name || participant.identity || "Guest";
  const initials = initialsFor(name);
  const avatarStyle = avatarGradientFor(participant.identity);

  const isScreenShare = trackRef.source === Track.Source.ScreenShare;
  const cameraOff = !isScreenShare && !cameraEnabled;

  return (
    <ParticipantContextIfNeeded participant={participant}>
      <div className="relative flex h-full min-h-[120px] w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-tile-from to-tile-to">
        {isTrackReference(trackRef) && !cameraOff ? (
          <VideoTrack
            trackRef={trackRef}
            className={
              isScreenShare
                ? "h-full w-full object-contain"
                : "h-full w-full object-cover"
            }
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3">
            <div
              className="flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold text-white shadow-xl shadow-black/20"
              style={avatarStyle}
            >
              {initials}
            </div>
            <p className="text-sm text-[#A99FC6]">Camera off</p>
          </div>
        )}

        {isSpeaking && !isScreenShare && (
          <div className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-[#2FD39B]"></div>
        )}

        <div className="absolute bottom-2 left-2 flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full bg-[#120D28]/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
            <span
              className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full text-[10px] font-bold"
              style={avatarStyle}
            >
              {initials}
            </span>
            <span>{name}</span>
            {isLocal && <span className="text-[#A99FC6]">(you)</span>}
          </div>
        </div>

        <div className="absolute bottom-2 right-2 flex flex-col items-end gap-1.5">
          {!isScreenShare && (
            <div
              className={`relative flex h-8 w-8 items-center justify-center rounded-full bg-[#120D28]/70 backdrop-blur ${
                micEnabled ? "text-[#2FD39B]" : "text-red-400"
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
                <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
              </svg>
              {!micEnabled && (
                <span className="pointer-events-none absolute h-[2px] w-4 rotate-45 rounded-full bg-red-400"></span>
              )}
            </div>
          )}
          {isScreenShare && (
            <div className="flex items-center gap-1 rounded-full bg-[#E5484D]/90 px-2.5 py-1.5 text-[10px] font-semibold text-white">
              SHARING
            </div>
          )}
          {isScreenShare && !cameraEnabled && (
            <div className="flex items-center gap-1.5 rounded-full bg-[#120D28]/80 px-2 py-1 backdrop-blur">
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                style={avatarStyle}
              >
                {initials}
              </span>
              <span className="text-[10px] font-semibold text-white">Camera off</span>
            </div>
          )}
        </div>
      </div>
    </ParticipantContextIfNeeded>
  );
}