import { NextResponse } from "next/server";
import { RoomServiceClient } from "livekit-server-sdk";
import { isHost } from "@/lib/roomStore";

function getLiveKitHost(): string {
  const url = process.env.LIVEKIT_URL ?? "wss://freemeet-gtqifg77.livekit.cloud";
  return url.replace(/^wss:\/\//, "https://").replace(/^ws:\/\//, "http://");
}

export async function POST(req: Request) {
  try {
    const { action, roomName, identity, targetIdentity, trackSid } = await req.json();

    if (!roomName || !identity || !targetIdentity) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Only the host can mute or remove participants.
    if (!isHost(roomName, identity)) {
      return NextResponse.json(
        { error: "Only the host can manage participants" },
        { status: 403 }
      );
    }

    if (action !== "mute" && action !== "kick") {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    const apiKey = process.env.LIVEKIT_API_KEY;
    const apiSecret = process.env.LIVEKIT_API_SECRET;

    if (!apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "LiveKit is not configured" },
        { status: 500 }
      );
    }

    const client = new RoomServiceClient(getLiveKitHost(), apiKey, apiSecret);

    if (action === "kick") {
      await client.removeParticipant(roomName, targetIdentity);
    } else if (action === "mute") {
      if (!trackSid) {
        return NextResponse.json(
          { error: "Track SID is required to mute" },
          { status: 400 }
        );
      }
      await client.mutePublishedTrack(roomName, targetIdentity, trackSid, true);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Participant API error:", error);
    return NextResponse.json({ error: "Failed to manage participant" }, { status: 500 });
  }
}