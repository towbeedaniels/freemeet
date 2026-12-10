# FreeMeet

**Free video meetings. No signup. No downloads. Just click and meet.**
Live demo: [freemeet-silk.vercel.app](https://freemeet-silk.vercel.app)

Click “Start Instant Meeting”, get a room link, share it — guests enter their name and they are in. No accounts, no app installs.

## Features

- **Instant rooms** — a unique link per meeting (`/room/[id]`); guests join from the browser
- **Host controls, enforced on the server** — the first person in a room is the host; hosts can lock the room with a passcode, mute participants and kick them out (`POST /api/participant`, `POST /api/room`)
- **In-meeting chat** over the LiveKit data channel, with unread badge and join/leave notices
- **Reactions**, screen share, camera flip, spotlight-on-speaker tiles
- **Clean exits** — `/left` screen (“You left” vs “You were removed by the host”)

## How it works

1. Visitor clicks **Start Instant Meeting** → a room ID is generated and they enter a display name
2. They share the link; guests opening it land in the same room and enter their name
3. `POST /api/token` mints a LiveKit token (first person = host; passcode checked when locked), `GET /api/room` reports lock/host state

## Tech stack

Next.js 16 · React 19 · Tailwind CSS 4 · [LiveKit](https://livekit.io) (WebRTC SFU, `@livekit/components-react`) — Space Grotesk + DM Sans, “Sunset Studio” palette.

## Run it

```bash
npm install
```

Create `.env.local` with your LiveKit Cloud credentials (never commit these):

```env
LIVEKIT_URL=wss://<your-project>.livekit.cloud
LIVEKIT_API_KEY=...
LIVEKIT_API_SECRET=...
```

```bash
npm run dev        # http://localhost:3000
npm run build
npm run lint && npm run typecheck
```

## Project structure

```
app/            Homepage, /room/[id], /left, API routes (token, room, participant)
components/     MeetingRoom, CustomMeetingRoom, ControlBar, ChatPanel,
                ParticipantPanel, NameModal, PasscodeModal, MeetingTile, …
lib/            Helpers (token/room logic)
SITE.md         Product/brand documentation for this site
```

---

Built by [Oluwatobi Daniels](https://github.com/towbeedaniels) · Lagos, Nigeria
