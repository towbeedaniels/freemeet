"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

function generateRoomId() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}

const FEATURE_HUES = [
  { bg: "#FFE9E6", text: "#F05A48", hover: "#FF7A66" },
  { bg: "#F0EDFE", text: "#6C5CE7", hover: "#8B7CF6" },
  { bg: "#E4F7EF", text: "#1F8A63", hover: "#2FA37B" },
  { bg: "#FFF3E0", text: "#D97706", hover: "#FFB660" },
  { bg: "#EAF4FE", text: "#2E7DCE", hover: "#5AA7E8" },
  { bg: "#FDEEF4", text: "#DB2777", hover: "#F06A93" },
];

export default function Home() {
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  function startMeeting() {
    setCreating(true);
    const roomId = generateRoomId();
    router.push(`/room/${roomId}?new=1`);
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Navbar */}
      <header className="border-b border-[var(--border)]">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF7A66] to-[#8B7CF6] shadow-lg shadow-[#FF7A66]/25">
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
              FreeMeet
            </span>
          </div>
          <span className="hidden rounded-full border border-[#2FA37B]/25 bg-[#2FA37B]/10 px-3 py-1 text-xs font-medium text-[#1F8A63] sm:block dark:border-[#34D399]/25 dark:bg-[#34D399]/10 dark:text-[#34D399]">
            100% free · No signup
          </span>
        </nav>
      </header>

      {/* Hero */}
      <main className="mx-auto max-w-6xl px-6">
        <section className="relative py-20 text-center sm:py-28">
          {/* soft color glows behind the headline */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-[140%] rounded-full bg-[#6C5CE7]/15 blur-[110px]"></div>
            <div className="absolute -top-24 left-1/2 h-80 w-80 translate-x-[40%] rounded-full bg-[#FF7A66]/15 blur-[110px]"></div>
          </div>

          <div className="relative mx-auto max-w-3xl">
            <div className="mb-6 inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-1.5 text-sm font-medium text-[var(--muted)] shadow-sm">
              <span className="mr-2 flex h-2 w-2 rounded-full bg-[var(--success)]"></span>
              No downloads. No accounts. No time limits.
            </div>

            <h1 className="font-[family-name:var(--font-display)] text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
              Meet now.
              <br />
              <span className="bg-gradient-to-r from-[#FF6F5E] via-[#F06A93] to-[#8B7CF6] bg-clip-text text-transparent">
                No setup.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-lg text-[var(--muted)] sm:text-xl">
              FreeMeet is video conferencing that works the instant you open the
              link. Start a meeting in one click, share it, and everyone joins —
              no account required.
            </p>

            <div className="mt-10">
              <button
                onClick={startMeeting}
                disabled={creating}
                className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-[#FF6F5E] to-[#F06A93] px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-[#FF6F5E]/30 transition-all hover:scale-[1.03] hover:shadow-2xl hover:shadow-[#F06A93]/40 disabled:opacity-60"
              >
                {creating ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
                    Creating your room…
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Start Instant Meeting
                  </>
                )}
              </button>
              <p className="mt-4 text-sm text-[var(--muted)]">
                Works in Chrome, Safari, Firefox &amp; Edge
              </p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-[var(--border)] py-20">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
            Three steps. That&apos;s it.
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Start a meeting",
                desc: "Click the button. FreeMeet generates a secure, private room link instantly.",
              },
              {
                step: "02",
                title: "Share the link",
                desc: "Send it to anyone. They join with just a name — no login, no download, no waiting.",
              },
              {
                step: "03",
                title: "Talk face to face",
                desc: "Crystal-clear video, real-time audio, screen sharing, and chat. All in your browser.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="group relative rounded-2xl border border-[var(--border)] bg-[var(--background)] p-8 transition-all hover:-translate-y-1 hover:border-[#8B7CF6]/40 hover:shadow-xl hover:shadow-[#8B7CF6]/10"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B7CF6] to-[#6C5CE7] font-[family-name:var(--font-display)] text-sm font-bold text-white shadow-lg shadow-[#8B7CF6]/25">
                  {item.step}
                </div>
                <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold">
                  {item.title}
                </h3>
                <p className="mt-2 leading-relaxed text-[var(--muted)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-[var(--border)] py-20">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need. Nothing you don&apos;t.
          </h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "HD video & audio",
                desc: "Real-time, browser-native streaming with automatic quality.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                ),
              },
              {
                title: "Screen sharing",
                desc: "Present your whole screen, a window, or a single tab.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="M2 5a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5z" />
                    <path d="M8 21h8M12 17v4" />
                  </svg>
                ),
              },
              {
                title: "In-meeting chat",
                desc: "Drop links and notes without interrupting the call.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z" />
                  </svg>
                ),
              },
              {
                title: "No account needed",
                desc: "Guests just type their name and they&apos;re in. That&apos;s the whole signup.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0110 0v4" />
                  </svg>
                ),
              },
              {
                title: "Fully encrypted",
                desc: "Secure transport encryption keeps your conversation private.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                ),
              },
              {
                title: "Works everywhere",
                desc: "Desktop and mobile browsers. No installs, no plugins.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <rect x="2" y="4" width="20" height="12" rx="2" />
                    <path d="M8 20h8M12 16v4" />
                  </svg>
                ),
              },
            ].map((feature, i) => {
              const hue = FEATURE_HUES[i % FEATURE_HUES.length];
              return (
                <div
                  key={feature.title}
                  className="group flex items-start gap-4 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-lg hover:shadow-black/5"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors"
                    style={{
                      backgroundColor: hue.bg,
                      color: hue.text,
                      boxShadow: `0 4px 14px ${hue.bg}`,
                    }}
                  >
                    {feature.icon}
                  </div>
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] font-semibold">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                      {feature.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-20">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3A2E7C] via-[#5B4BC4] to-[#7C3AED] px-8 py-16 text-center text-white shadow-2xl shadow-[#5B4BC4]/30 sm:px-16">
            <div className="pointer-events-none absolute inset-0 opacity-[0.15] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:24px_24px]"></div>
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#F06A93]/30 blur-[90px]"></div>
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#FFB660]/25 blur-[90px]"></div>
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
                Your next meeting is one click away.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-white/75">
                Free forever. No credit card, no account, no excuses.
              </p>
              <button
                onClick={startMeeting}
                disabled={creating}
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-8 py-4 text-lg font-semibold text-[#5B4BC4] shadow-xl transition-transform hover:scale-105 disabled:opacity-60"
              >
                {creating ? "Creating your room…" : "Start Instant Meeting"}
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <p className="text-sm text-[var(--muted)]">
            © {new Date().getFullYear()} FreeMeet. Free video meetings for everyone.
          </p>
          <p className="text-sm text-[var(--muted)]">
            Built on secure, open WebRTC technology.
          </p>
        </div>
      </footer>
    </div>
  );
}