"use client";

import { useLocalParticipant } from "@livekit/components-react";
import { useCallback } from "react";

interface ControlBarProps {
  onChat: () => void;
  chatOpen: boolean;
  chatUnread: number;
  onParticipants: () => void;
  participantsOpen: boolean;
  onShare: () => void;
  onLeave: () => void;
  onReact: () => void;
  onUserMicToggle: () => void;
  onFlipCamera: () => void;
  participantCount: number;
  isHost: boolean;
  roomLocked: boolean;
  onToggleLock: () => void;
}

function MicIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
      <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
      {muted && <line x1="3" y1="3" x2="21" y2="21" />}
    </svg>
  );
}

function CamIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      {off && <line x1="3" y1="3" x2="21" y2="21" />}
    </svg>
  );
}

function FlipIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="8.5" width="16" height="10" rx="1.6" />
      <path d="M8 8.5l1.2-1.8a.8.8 0 01.7-.4h4.2a.8.8 0 01.7.4L16 8.5" />
      <circle cx="12" cy="13" r="2.9" />
      <path d="M5.5 5.8a8.2 8.2 0 0111.2-2" />
      <path d="M17.2 2.4l.5 1.9-1.7.9" />
      <path d="M18.5 20.2a8.2 8.2 0 01-11.2 2" />
      <path d="M6.8 23.6l-.5-1.9 1.7-.9" />
    </svg>
  );
}

function ScreenIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 5a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5z" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}

function ThumbsUpIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 10v12" />
      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
    </svg>
  );
}

export default function ControlBar({
  onChat,
  chatOpen,
  chatUnread,
  onParticipants,
  participantsOpen,
  onShare,
  onLeave,
  onReact,
  onUserMicToggle,
  onFlipCamera,
  participantCount,
  isHost,
  roomLocked,
  onToggleLock,
}: ControlBarProps) {
  const {
    localParticipant,
    isMicrophoneEnabled,
    isCameraEnabled,
    isScreenShareEnabled,
  } = useLocalParticipant();

  const toggleMic = useCallback(() => {
    onUserMicToggle();
    localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
  }, [localParticipant, isMicrophoneEnabled, onUserMicToggle]);

  const toggleCam = useCallback(() => {
    localParticipant.setCameraEnabled(!isCameraEnabled);
  }, [localParticipant, isCameraEnabled]);

  const toggleScreenShare = useCallback(() => {
    localParticipant.setScreenShareEnabled(!isScreenShareEnabled);
  }, [localParticipant, isScreenShareEnabled]);

  return (
    <div className="flex items-center justify-center gap-2 border-t border-white/10 bg-room-panel/95 px-4 py-3 backdrop-blur sm:gap-3">
      <button
        onClick={toggleMic}
        className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${
          isMicrophoneEnabled
            ? "bg-[#2FD39B] text-[#06170F] shadow-lg shadow-[#2FD39B]/30 hover:brightness-110"
            : "bg-white text-black hover:bg-gray-100"
        }`}
        title={isMicrophoneEnabled ? "Mute" : "Unmute"}
      >
        <MicIcon muted={!isMicrophoneEnabled} />
      </button>

      <button
        onClick={toggleCam}
        className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${
          isCameraEnabled
            ? "bg-[#8B7CF6] text-white shadow-lg shadow-[#8B7CF6]/30 hover:brightness-110"
            : "bg-white text-black hover:bg-gray-100"
        }`}
        title={isCameraEnabled ? "Turn off camera" : "Turn on camera"}
      >
        <CamIcon off={!isCameraEnabled} />
      </button>

      <button
        onClick={onFlipCamera}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:scale-105 hover:bg-white/20"
        title="Flip camera (front/back)"
      >
        <FlipIcon />
      </button>

      <button
        onClick={toggleScreenShare}
        className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${
          isScreenShareEnabled
            ? "bg-[#F06A93] text-white shadow-lg shadow-[#F06A93]/30 hover:brightness-110"
            : "bg-white/10 text-white hover:bg-white/20"
        }`}
        title={isScreenShareEnabled ? "Stop sharing" : "Share screen"}
      >
        <ScreenIcon />
      </button>

      <div className="mx-1 hidden h-8 w-px bg-white/10 sm:block" />

      <button
        onClick={onShare}
        className="flex h-12 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-medium text-white transition-colors hover:bg-white/20"
        title="Copy meeting link"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
        </svg>
        <span className="hidden sm:inline">Share</span>
      </button>

      <button
        onClick={onReact}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-all hover:scale-105 hover:bg-white/20"
        title="Send a reaction 👍"
      >
        <ThumbsUpIcon />
      </button>

      {isHost && (
        <button
          onClick={onToggleLock}
          className={`flex h-12 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors ${
            roomLocked
              ? "bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
              : "bg-white/10 text-white hover:bg-white/20"
          }`}
          title={roomLocked ? "Room is locked (click to manage)" : "Lock room with passcode"}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" />
            <path d="M7 11V7a5 5 0 0110 0v4" />
          </svg>
          <span className="hidden sm:inline">{roomLocked ? "Locked" : "Lock"}</span>
        </button>
      )}

      <button
        onClick={onParticipants}
        className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-all ${
          participantsOpen
            ? "bg-[#8B7CF6] text-white shadow-lg shadow-[#8B7CF6]/30"
            : "bg-white/10 text-white hover:bg-white/20"
        }`}
        title="Participants"
      >
        <PeopleIcon />
        {participantCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#FF6F5E] text-[10px] font-bold text-white">
            {participantCount}
          </span>
        )}
      </button>

      <button
        onClick={onChat}
        className={`relative flex h-12 w-12 items-center justify-center rounded-full transition-all ${
          chatOpen
            ? "bg-[#8B7CF6] text-white shadow-lg shadow-[#8B7CF6]/30"
            : "bg-white/10 text-white hover:bg-white/20"
        }`}
        title="Chat"
      >
        <SendIcon />
        {chatUnread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#FF6F5E] text-[10px] font-bold text-white">
            {chatUnread > 9 ? "9+" : chatUnread}
          </span>
        )}
      </button>

      <div className="mx-1 hidden h-8 w-px bg-white/10 sm:block" />

      <button
        onClick={onLeave}
        className="flex h-12 items-center gap-2 rounded-full bg-[#E5484D] px-5 text-sm font-semibold text-white transition-all hover:bg-[#D33A3F] hover:shadow-lg hover:shadow-[#E5484D]/30"
        title="Leave meeting"
      >
        <PhoneIcon />
        <span className="hidden sm:inline">Leave</span>
      </button>
    </div>
  );
}