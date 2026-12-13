
"use client";

import {
  CalendarDays,
  Clock3,
  ShieldCheck,
  Sparkles,
  MoonStar,
} from "lucide-react";

export default function Welcome({
  user,
  todayDate,
  selectedDate,
  setSelectedDate,
}) {
  const isAdmin = user?.role === "admin";

  return (
    <section className="relative mb-8 overflow-hidden rounded-[2rem] border border-emerald-700/20 bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#047857] p-6 text-white shadow-[0_20px_50px_-15px_rgba(6,78,59,0.35)] sm:p-8 lg:p-10">

      {/* Background Decorations */}
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-teal-300/10 blur-3xl" />

      <div className="pointer-events-none absolute right-8 top-8 opacity-[0.08]">
        <MoonStar size={150} strokeWidth={0.7} />
      </div>

      {/* Decorative Pattern */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.04]">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-center">

        {/* Greeting */}
        <div className="min-w-0">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1.5">
            <Sparkles size={14} className="text-amber-300" />
            <span className="text-[11px] font-bold tracking-wide text-amber-200">
              PRAYER ATTENDANCE
            </span>
          </div>

          <p className="mb-1 text-sm font-medium text-emerald-200">
            আসসালামু আলাইকুম ওয়া রহমাতুল্লাহ,
          </p>

          <h1 className="break-words text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
            {user?.name || "সম্মানিত সদস্য"}
            <span className="ml-2 inline-block">👋</span>
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold text-emerald-100 backdrop-blur-md">
              {isAdmin ? (
                <>
                  <ShieldCheck size={12} className="text-amber-300" />
                  ADMIN
                </>
              ) : (
                <>
                  <MoonStar size={12} />
                  COMMUNITY MEMBER
                </>
              )}
            </span>
          </div>

          <p className="mt-4 max-w-xl text-xs leading-6 text-emerald-100/80 sm:text-sm">
            {isAdmin
              ? "আপনি অ্যাডমিন। সদস্যদের দৈনিক নামাজের উপস্থিতি পর্যবেক্ষণ ও অনুমোদিত পরিবর্তন করতে পারবেন।"
              : "আজকের পাঁচ ওয়াক্ত নামাজের উপস্থিতি নিয়মিত আপডেট করুন। প্রতিটি ওয়াক্তের হিসাব যত্নসহকারে সংরক্ষিত হবে।"}
          </p>
        </div>

        {/* Date Card */}
        <div className="w-full shrink-0 rounded-2xl border border-white/15 bg-white/10 p-4 shadow-lg backdrop-blur-xl sm:w-auto sm:min-w-[220px] sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-200/20 bg-amber-300/15 text-amber-200">
              <CalendarDays size={18} />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-200">
                Selected Date
              </p>
              <p className="text-xs font-semibold text-white">
                {isAdmin ? "তারিখ নির্বাচন করুন" : "আজকের তারিখ"}
              </p>
            </div>
          </div>

          {isAdmin ? (
            <input
              type="date"
              value={selectedDate || ""}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full rounded-xl border border-white/20 bg-emerald-950/40 px-3 py-2.5 text-sm font-bold text-white outline-none transition focus:border-amber-300 focus:ring-2 focus:ring-amber-300/20 [color-scheme:dark]"
            />
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-emerald-950/30 px-3 py-3">
              <Clock3 size={17} className="text-amber-300" />
              <p className="text-base font-extrabold text-white">
                {todayDate || "আজকের তারিখ"}
              </p>
            </div>
          )}

          <p className="mt-3 text-[10px] font-medium text-emerald-200/70">
            {isAdmin
              ? "নির্বাচিত তারিখের Attendance দেখুন"
              : "প্রতিদিন নিয়মিত নামাজ আদায় করুন"}
          </p>
        </div>
      </div>

      {/* Bottom Gold Line */}
      <div className="absolute bottom-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-amber-300/60 to-transparent" />
    </section>
  );
}
