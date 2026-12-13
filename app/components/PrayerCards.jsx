
"use client";

import {
  Check,
  LockKeyhole,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

const PRAYERS = [
  { key: "fajr", label: "ফজর", time: "ভোর", icon: "🌅", english: "FAJR" },
  { key: "dhuhr", label: "যোহর", time: "দুপুর", icon: "☀️", english: "DHUHR" },
  { key: "asr", label: "আসর", time: "বিকাল", icon: "🌤️", english: "ASR" },
  { key: "maghrib", label: "মাগরিব", time: "সন্ধ্যা", icon: "🌇", english: "MAGHRIB" },
  { key: "isha", label: "এশা", time: "রাত", icon: "🌙", english: "ISHA" },
];

export default function PrayerCards({
  myPrayer,
  onTogglePrayer,
  loadingPrayer,
}) {
  const completedCount = PRAYERS.filter(
    (prayer) => myPrayer?.[prayer.key] === true
  ).length;

  const progress = (completedCount / 5) * 100;

  return (
    <section className="mb-10">

      {/* Section Header */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles size={19} className="text-amber-500" />

            <h2 className="text-xl font-black text-emerald-950 sm:text-2xl">
              আজকের ৫ ওয়াক্ত নামাজ
            </h2>
          </div>

          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            প্রতিটি নামাজ আদায়ের পর এখানে চিহ্নিত করুন।
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-full border border-amber-200 bg-amber-50 px-3 py-2 sm:self-auto">
          <LockKeyhole size={14} className="text-amber-700" />
          <span className="text-[11px] font-bold text-amber-800">
            সাবমিটের পর লক হবে
          </span>
        </div>
      </div>

      {/* Progress Summary */}
      <div className="mb-5 rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-amber-50/50 p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-emerald-800">
              আজকের অগ্রগতি
            </p>

            <p className="mt-1 text-sm font-extrabold text-emerald-950">
              {completedCount} / ৫ ওয়াক্ত সম্পন্ন
            </p>
          </div>

          <div className="text-right">
            <span className="text-2xl font-black text-emerald-800">
              {progress}%
            </span>
          </div>
        </div>

        <div className="h-2.5 overflow-hidden rounded-full bg-white shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-700 transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-2 text-[11px] font-medium text-emerald-700">
          {completedCount === 5
            ? "মাশাআল্লাহ! আজকের পাঁচ ওয়াক্ত সম্পন্ন হয়েছে।"
            : "নিয়মিত নামাজ আদায়ের চেষ্টা চালিয়ে যান।"}
        </p>
      </div>

      {/* Prayer Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">

        {PRAYERS.map((prayer) => {
          const isDone = myPrayer?.[prayer.key] === true;
          const isLoading = loadingPrayer === prayer.key;

          return (
            <button
              key={prayer.key}
              type="button"
              disabled={isDone || isLoading}
              onClick={() => onTogglePrayer(prayer.key)}
              className={`group relative flex min-h-[175px] flex-col items-center justify-center overflow-hidden rounded-[1.7rem] border p-4 transition-all duration-300 sm:min-h-[195px] sm:p-5 ${
                isDone
                  ? "border-emerald-500 bg-gradient-to-br from-emerald-500 via-emerald-600 to-teal-700 text-white shadow-lg shadow-emerald-200/70"
                  : "border-emerald-900/10 bg-white text-emerald-950 shadow-[0_8px_25px_-15px_rgba(6,78,59,0.2)] hover:-translate-y-1 hover:border-emerald-300 hover:bg-emerald-50/50 hover:shadow-lg active:scale-[0.97]"
              }`}
            >
              {/* Background Decoration */}
              {isDone && (
                <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/10 blur-xl" />
              )}

              {/* Prayer Icon */}
              <span className="relative mb-3 text-4xl transition-transform duration-300 group-hover:scale-110 sm:text-5xl">
                {prayer.icon}
              </span>

              {/* Prayer Name */}
              <span className="relative text-lg font-black sm:text-xl">
                {prayer.label}
              </span>

              <span
                className={`mt-1 text-[10px] font-bold tracking-[0.18em] ${
                  isDone ? "text-emerald-100" : "text-slate-400"
                }`}
              >
                {prayer.english}
              </span>

              <span
                className={`mt-1 text-xs ${
                  isDone ? "text-emerald-100" : "text-slate-500"
                }`}
              >
                {prayer.time}
              </span>

              {/* Status */}
              <div className="relative mt-4">
                {isLoading ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-[11px] font-bold text-white">
                    <LoaderCircle size={13} className="animate-spin" />
                    সেভ হচ্ছে...
                  </span>
                ) : isDone ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-[11px] font-extrabold text-white">
                    <Check size={14} />
                    সম্পন্ন
                    <LockKeyhole size={11} />
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-extrabold text-emerald-700 transition-all group-hover:bg-emerald-700 group-hover:text-white">
                    <Check size={13} />
                    পড়েছি
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

    </section>
  );
}
