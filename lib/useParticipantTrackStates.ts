"use client";

import { useEffect, useState } from "react";
import { Participant, ParticipantEvent } from "livekit-client";

export function useParticipantTrackStates(
  participant: Participant
): { micEnabled: boolean; cameraEnabled: boolean } {
  const [micEnabled, setMicEnabled] = useState(participant.isMicrophoneEnabled);
  const [cameraEnabled, setCameraEnabled] = useState(participant.isCameraEnabled);

  useEffect(() => {
    const update = () => {
      setMicEnabled(participant.isMicrophoneEnabled);
      setCameraEnabled(participant.isCameraEnabled);
    };
    const events = [
      ParticipantEvent.TrackMuted,
      ParticipantEvent.TrackUnmuted,
      ParticipantEvent.TrackPublished,
      ParticipantEvent.TrackUnpublished,
    ] as const;
    events.forEach((e) => participant.on(e, update));
    return () => {
      events.forEach((e) => participant.off(e, update));
    };
  }, [participant]);

  return { micEnabled, cameraEnabled };
}