"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function LeftContent() {
  const searchParams = useSearchParams();
  const kicked = searchParams.get("reason") === "kicked";

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-room-bg px-4 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/3 h-[30rem] w-[30rem] rounded-full bg-[#6C5CE7]/25 blur-[130px]"></div>
        <div className="absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-[#F06A93]/20 blur-[120px]"></div>
      </div>

      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-room-panel/80 p-10 text-center shadow-2xl backdrop-blur">
        <div
          className={`mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${
            kicked
              ? "bg-gradient-to-br from-[#F06A93] to-[#E5484D]"
              : "bg-gradient-to-br from-[#8B7CF6] to-[#6C5CE7]"
          } shadow-xl shadow-black/20`}
        >
          {kicked ? (
            <svg viewBox="0 0 24 24" className="h-8 w-8 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-8 w-8 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
            </svg>
          )}
        </div>

        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight">
          {kicked ? "You were removed" : "You left the meeting"}
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#A99FC6]">
          {kicked
            ? "The host removed you from this meeting. No hard feelings — you can always join another."
            : "Thanks for meeting with FreeMeet. No accounts, no records — see you at the next one."}
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF6F5E] to-[#F06A93] px-6 py-3.5 text-base font-semibold text-white shadow-xl shadow-[#FF6F5E]/25 transition-all hover:scale-[1.03]"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          Start a new meeting
        </Link>
      </div>
    </div>
  );
}

export default function LeftPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-room-bg">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-[#8B7CF6]"></div>
        </div>
      }
    >
      <LeftContent />
    </Suspense>
  );
}