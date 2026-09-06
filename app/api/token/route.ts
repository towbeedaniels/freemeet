import { AccessToken } from "livekit-server-sdk";
import { NextResponse } from "next/server";
import {
  getHostIdentity,
  isLocked,
  setHostIdentity,
  verifyPasscode,
} from "@/lib/roomStore";

export async function POST(req: Request) {
  try {
    const {
      roomName,
      participantName = "",
      identity = "",
      passcode = "",
    } = await req.json();

    if (!roomName) {
      return NextResponse.json(
        { error: "Room name is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "LiveKit is not configured" },
        { status: 500 }
      );
    }

    // If the room is locked, a correct passcode is required.
    if (isLocked(roomName)) {
      if (!passcode || !verifyPasscode(roomName, passcode)) {
        return NextResponse.json(
          { error: "This meeting is locked. A passcode is required." },
          { status: 403 }
        );
      }
    }

    // The first person to get a token for a room becomes the host.
    const isHost = !getHostIdentity(roomName);

    // Use the stable per-browser identity if provided, otherwise generate one.
    const cleanIdentity = (identity || `u-${Math.random().toString(36).slice(2, 10)}`)
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 64);
    const displayName = (participantName.trim() || "Guest").slice(0, 40);

    if (isHost) {
      setHostIdentity(roomName, cleanIdentity);
    }

    const at = new AccessToken(apiKey, apiSecret, {
      identity: cleanIdentity,
      name: displayName,
    });

    at.addGrant({
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    const token = await at.toJwt();

    return NextResponse.json({
      token,
      identity: cleanIdentity,
      isHost,
    });
  } catch (error) {
    console.error("Token generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate token" },
      { status: 500 }
    );
  }
}