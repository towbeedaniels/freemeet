"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  useDataChannel,
  useLocalParticipant,
  useRoomContext,
} from "@livekit/components-react";
import { Participant, RoomEvent } from "livekit-client";

export interface RoomChatMessage {
  id: string;
  senderIdentity: string;
  senderName: string;
  body: string;
  timestamp: number;
  isLocal: boolean;
  isSystem?: boolean;
}

const CHAT_TOPIC = "fmeet-chat";

function encodeMessage(id: string, body: string, timestamp: number): Uint8Array {
  return new TextEncoder().encode(JSON.stringify({ id, body, timestamp }));
}

export function useRoomChat() {
  const { localParticipant } = useLocalParticipant();
  const room = useRoomContext();
  const [messages, setMessages] = useState<RoomChatMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const seenIds = useRef(new Set<string>());

  const appendMessage = useCallback((msg: RoomChatMessage) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  }, []);

  const addSystemMessage = useCallback(
    (body: string) => {
      const id = `system-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      appendMessage({
        id,
        senderIdentity: "system",
        senderName: "System",
        body,
        timestamp: Date.now(),
        isLocal: false,
        isSystem: true,
      });
    },
    [appendMessage]
  );

  // Announce when another participant joins or leaves, in the chat box.
  useEffect(() => {
    const onConnected = (participant: Participant) => {
      const name = participant.name || participant.identity;
      addSystemMessage(`${name} joined`);
    };
    const onDisconnected = (participant: Participant) => {
      const name = participant.name || participant.identity;
      addSystemMessage(`${name} left`);
    };
    room.on(RoomEvent.ParticipantConnected, onConnected);
    room.on(RoomEvent.ParticipantDisconnected, onDisconnected);
    return () => {
      room.off(RoomEvent.ParticipantConnected, onConnected);
      room.off(RoomEvent.ParticipantDisconnected, onDisconnected);
    };
  }, [room, addSystemMessage]);

  const { send } = useDataChannel(CHAT_TOPIC, (msg) => {
    const from = msg.from;
    if (!from) return;
    let payload: { id?: string; body?: string; timestamp?: number } = {};
    try {
      payload = JSON.parse(new TextDecoder().decode(msg.payload));
    } catch {
      return;
    }
    const id = typeof payload.id === "string" ? payload.id : `${from.identity}-${Date.now()}`;
    if (seenIds.current.has(id)) return;
    seenIds.current.add(id);
    const remote: RoomChatMessage = {
      id,
      senderIdentity: from.identity,
      senderName: from.name || from.identity,
      body: typeof payload.body === "string" ? payload.body : "",
      timestamp: typeof payload.timestamp === "number" ? payload.timestamp : Date.now(),
      isLocal: false,
    };
    if (!remote.body) return;
    appendMessage(remote);
    if (!from.isLocal) {
      setUnreadCount((n) => n + 1);
    }
  });

  const sendMessage = useCallback(
    (body: string) => {
      const trimmed = body.trim();
      if (!trimmed) return;
      const id = `${localParticipant.identity}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const timestamp = Date.now();
      seenIds.current.add(id);
      appendMessage({
        id,
        senderIdentity: localParticipant.identity,
        senderName: localParticipant.name || localParticipant.identity,
        body: trimmed,
        timestamp,
        isLocal: true,
      });
      send(encodeMessage(id, trimmed, timestamp), {
        topic: CHAT_TOPIC,
        reliable: true,
      }).catch(() => {});
    },
    [localParticipant, send, appendMessage]
  );

  const clearUnread = useCallback(() => setUnreadCount(0), []);

  useEffect(() => {
    const seen = seenIds.current;
    return () => {
      seen.clear();
    };
  }, []);

  return useMemo(
    () => ({ messages, unreadCount, sendMessage, clearUnread }),
    [messages, unreadCount, sendMessage, clearUnread]
  );
}