"use client";

import { LiveKitRoom, RoomAudioRenderer } from "@livekit/components-react";
import "@livekit/components-styles";
import CustomMeetingRoom from "./CustomMeetingRoom";

interface MeetingRoomProps {
  roomName: string;
  token: string;
}

export default function MeetingRoom({ roomName, token }: MeetingRoomProps) {
  const serverUrl =
    process.env.NEXT_PUBLIC_LIVEKIT_URL ||
    "wss://freemeet-gtqifg77.livekit.cloud";

  return (
    <div className="h-screen w-full">
      <LiveKitRoom
        serverUrl={serverUrl}
        token={token}
        connect={true}
        video={true}
        audio={true}
        className="h-full"
      >
        <RoomAudioRenderer />
        <CustomMeetingRoom roomName={roomName} />
      </LiveKitRoom>
    </div>
  );
}