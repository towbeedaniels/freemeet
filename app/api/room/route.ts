import { NextResponse } from "next/server";
import {
  clearPasscode,
  getHostIdentity,
  getRoomInfo,
  isHost,
  isLocked,
  setHostIdentity,
  setPasscode,
} from "@/lib/roomStore";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const roomName = searchParams.get("roomName") ?? "";

  if (!roomName) {
    return NextResponse.json({ error: "Room name is required" }, { status: 400 });
  }

  const info = getRoomInfo(roomName);

  return NextResponse.json({
    locked: isLocked(roomName),
    hostIdentity: info.hostIdentity ?? null,
  });
}

export async function POST(req: Request) {
  try {
    const { action, roomName, identity, passcode } = await req.json();

    if (!roomName) {
      return NextResponse.json({ error: "Room name is required" }, { status: 400 });
    }

    if (action === "setHost") {
      // Explicit first-join host registration (used by clients on first load).
      if (!getHostIdentity(roomName)) {
        if (!identity) {
          return NextResponse.json({ error: "Identity is required" }, { status: 400 });
        }
        setHostIdentity(roomName, identity);
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "lock" || action === "unlock") {
      if (!identity || !isHost(roomName, identity)) {
        return NextResponse.json({ error: "Only the host can lock the room" }, { status: 403 });
      }
      if (action === "lock") {
        const cleanPasscode = (passcode ?? "").trim();
        if (cleanPasscode.length < 4) {
          return NextResponse.json(
            { error: "Passcode must be at least 4 characters" },
            { status: 400 }
          );
        }
        setPasscode(roomName, cleanPasscode);
      } else {
        clearPasscode(roomName);
      }
      const hostIdentity = getHostIdentity(roomName);
      return NextResponse.json({ ok: true, locked: isLocked(roomName), hostIdentity });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("Room API error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}