# FreeMeet

> Free video meetings. No signup. No downloads. Just click and meet.

## Brand Identity
- **Personality:** Simple, fast, trustworthy — but warm and a little playful
- **Palette — "Sunset Studio":** coral-to-violet sunset on twilight indigo
  - Brand gradient: coral `#FF6F5E` → violet `#8B7CF6`
  - Helper hues: amber `#FFB660` · mint `#2FD39B` · sky `#5AA7E8` · rose `#F06A93`
  - Homepage light: `#FAF5EC` paper bg, ink `#2C2430`, warm border `#EBDFCF`
  - Homepage dark: deep indigo `#171230`
  - Meeting room: twilight stage `#171330`, panels `#1E183E`, tiles gradient `#2E2757 → #201A49`
  - Status: speaking = mint, host = amber, mic off = red, screen share = rose, leave = `#E5484D`
- **Fonts:** Space Grotesk (headings) + DM Sans (body)

## Pages
- **Homepage** (`/`) — Sunset-gradient landing page with "Start Instant Meeting" button
- **Meeting Room** (`/room/[id]`) — Twilight-themed video conference room
- **Left / Kicked screen** (`/left`) — Shown after leaving a meeting, or "You were removed" when the host kicks you

## How It Works
1. User visits homepage → clicks "Start Instant Meeting"
2. System generates a unique room ID → asks for display name
3. User enters meeting → shares the link (guests opening the link land on `/room/[id]` and enter their name)
4. Guests join instantly — no account, no download

## Tech Stack
- Frontend: Next.js 16 + React 19 + Tailwind CSS 4
- Video: LiveKit Cloud (WebRTC SFU) — free tier
- API routes: token generation, room lock management, host controls

## Infrastructure (LiveKit Cloud)
- Project URL: `wss://freemeet-gtqifg77.livekit.cloud`
- API key & secret live in `.env.local` — **never share these**
- Account dashboard: https://cloud.livekit.io

## API Routes
- `POST /api/token` — creates a LiveKit token; first person in a room becomes host; checks passcode when locked
- `GET /api/room` — returns whether the room is locked and who the host is
- `POST /api/room` — host can lock/unlock the room with a passcode
- `POST /api/participant` — host can mute a participant's mic or kick them out

## Host Controls
- **First person into a room is the host** (detected automatically)
- Hosts see a **Lock** button in the control bar → sets a passcode; joiners must enter it
- Hosts see **mute** and **kick** buttons when hovering over guests in the Participants panel
- Non-hosts cannot lock the room, kick, or mute — enforced on the server

## Components
- **NameModal** — display name entry; shows a passcode field when the room is locked
- **MeetingRoom** — connects to LiveKit, renders remote audio
- **CustomMeetingRoom** — video grid + chat/participants panels + lock handling + reactions + chat unread badge
- **MeetingTile** — one participant's tile; click to spotlight them, shows a 👍 pop-up on reactions
- **VideoTile** — one participant's video feed. Shows the person's initials (OD, BT…) as a placeholder when their camera is off; a green mic icon when their mic is on and a red one with a slash when muted; a name chip; and an "initials + Camera off" badge on a screen-share tile when the presenter's camera is off
- **ControlBar** — mic, camera, flip camera (front/back), screen share, 👍 reaction, share link, lock (host), participants, chat, leave. The chat button shows a coral badge (cap "9+") when there are unread messages
- **ChatPanel** — real-time in-meeting text chat (LiveKit data channel); opening it clears the unread badge. Shows small system notices when a participant joins or leaves
- **ParticipantPanel** — participant list with speaking indicator + host controls
- **PasscodeModal** — set/remove the room passcode (host only)
- **Toast** — custom notification popups at top of screen
- **LeftPage** — "You left the meeting" / "You were removed" screens

## Key Design Decisions
- Exactly **one tile per participant** — the grid is collapsed by participant (camera + active screen-share tracks each appear once). We use our own CSS grid instead of LiveKit's GridLayout, which also fixes a "Element not part of the array" console error
- A participant sharing their screen is **auto-spotlighted** — their screen becomes the big main tile and everyone else (faces or initials placeholders) sits in a strip below; a sharer never appears as both camera + screen at once
- Click a tile to **spotlight** it; everyone sees it pinned big (manual spotlight applies when nobody is sharing — the screen always takes the main stage during a share)
- **Mic status** is read from `participant.isMicrophoneEnabled` (reactive to track mute/publish events), so a muted mic shows a red slashed mic icon on the tile — the camera track's mute state is not used for this
- **Camera off** shows the person's initials monogram (e.g. "OD" for Oluwatobi Daniels) instead of a dead/black video frame
- The **👍 reaction** travels as a lightweight data-channel message and shows as a floating pop on the target's tile
- **Chat uses a plain reliable data channel** (`fmeet-chat` topic) with the same mechanism as reactions — not LiveKit's chat stream, which had dropped messages in this setup. Chat history lives at the room level so it survives opening/closing the panel, and the chat button shows an **unread badge** while the panel is closed
- Host mute/kick actions show a toast on the guest side; a kicked guest is routed to the `/left` "removed" screen
- Each browser keeps a **stable identity** in localStorage so a reload keeps you as the same participant and host
- LiveKit room state (host, passcode) is stored in server memory — resets when the server restarts (fine for MVP)

## Environment Variables
Located in `.env.local`:
- `LIVEKIT_URL` / `NEXT_PUBLIC_LIVEKIT_URL` — WebSocket URL
- `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` — server credentials
- `NEXT_PUBLIC_APP_URL` — app base URL

## Recent Changes
- 2026-09-06: Added a flip camera button (front/back) in the control bar — lets phone/mobile users switch between cameras on any device with 2+ cameras
- 2026-09-06: Chat box now shows a notice when a participant joins or leaves the meeting
- 2026-09-06: Chat now works reliably and survives closing/reopening the panel; the chat button shows a coral unread badge (cap "9+") while the panel is closed
- 2026-09-06: Mic status now shows on every tile — green icon when on, red slashed icon when muted (was reading the camera's mute state)
- 2026-09-06: Camera-off now shows the person's initials (OD) placeholder instead of a black frame; presenter's initials + "Camera off" badge appears on their screen tile when their camera is off
- 2026-09-06: One tile per participant — screen shares no longer add a duplicate tile; the sharer's screen auto-takes the main stage with everyone else in a strip
- 2026-09-06: Full "Sunset Studio" redesign — replaced black with warm coral→violet gradients and twilight indigo meeting room; themed avatars, colored controls, soft glows
- 2026-09-06: Added pin/spotlight — click any tile to feature that participant for everyone
- 2026-09-06: Added 👍 reactions that pop up on the target's tile
- 2026-09-06: Guests now see a toast when the host mutes or kicks them; kicked guests land on a "You were removed" screen
- 2026-09-06: Added a "You left the meeting" screen after hitting Leave
- 2026-09-06: Fixed the LiveKit "Element not part of the array" console error by replacing GridLayout with our own grid
- 2026-09-06: Added host controls — room locking with passcode, mute participant, kick participant (server-enforced)
- 2026-09-06: Fixed duplicate video tiles — each participant now appears once (was showing 2–4 tiles per person)
- 2026-09-06: Added stable per-browser identity so reloads don't create a new participant
- 2026-09-06: Built FreeMeet MVP — landing page, room creation, LiveKit integration, video grid, mic/camera/screen controls, chat, participant panel, toasts