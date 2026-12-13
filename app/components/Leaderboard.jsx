
"use client";

import {
  Trophy,
  Medal,
  Crown,
  Sparkles,
  Users,
} from "lucide-react";

export default function Leaderboard({ users = [], prayers = [] }) {
  const keys = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

  const ranked = users
    .map((user) => {
      const prayer = prayers.find(
        (item) => String(item.userId) === String(user._id)
      ) || {};

      const count = keys.filter((key) => prayer[key] === true).length;

      return { ...user, count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const medals = [
    {
      icon: Crown,
      color: "text-amber-500",
      bg: "bg-amber-100",
      border: "border-amber-200",
    },
    {
      icon: Medal,
      color: "text-slate-500",
      bg: "bg-slate-100",
      border: "border-slate-200",
    },
    {
      icon: Medal,
      color: "text-orange-600",
      bg: "bg-orange-100",
      border: "border-orange-200",
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-[2rem] mb-5 border border-emerald-900/10 bg-white p-5 shadow-[0_15px_45px_-18px_rgba(6,78,59,0.16)] sm:p-7">

      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-50 blur-3xl" />

      {/* Header */}
      <div className="relative mb-6 flex items-center justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
              <Trophy size={19} />
            </div>

            <h3 className="text-lg font-black text-emerald-950">
              আজকের শীর্ষ মুসল্লি
            </h3>
          </div>

          <p className="text-xs text-slate-500">
            নিয়মিত নামাজ আদায়ে এগিয়ে থাকা সদস্যরা
          </p>
        </div>

        <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-extrabold text-emerald-800">
          TOP 5
        </span>
      </div>

      {/* Leaderboard */}
      {ranked.length > 0 ? (
        <div className="relative space-y-3">
          {ranked.map((user, index) => {
            const medal = medals[index];
            const MedalIcon = medal?.icon;
            const progress = (user.count / 5) * 100;

            const photo =
              user.photoURL ||
              user.profilePicture ||
              user.image;

            return (
              <div
                key={user._id}
                className={`group flex items-center justify-between gap-3 rounded-2xl border p-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-4 ${
                  index === 0
                    ? "border-amber-200 bg-gradient-to-r from-amber-50 to-emerald-50/70"
                    : "border-slate-100 bg-slate-50/80 hover:border-emerald-200 hover:bg-emerald-50/50"
                }`}
              >
                {/* User information */}
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm font-black ${
                      medal
                        ? `${medal.bg} ${medal.color} ${medal.border}`
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    {medal ? (
                      <MedalIcon size={19} />
                    ) : (
                      index + 1
                    )}
                  </div>

                  <div className="relative shrink-0">
                    {photo ? (
                      <img
                        src={photo}
                        alt={user.name || "Member"}
                        className="h-11 w-11 rounded-full border-2 border-white object-cover shadow-sm"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-emerald-600 to-emerald-900 text-base font-black text-white shadow-sm">
                        {(user.name || "U").charAt(0).toUpperCase()}
                      </div>
                    )}

                    {index === 0 && (
                      <span className="absolute -right-1 -top-1 text-sm">
                        👑
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-slate-800">
                      {user.name || "Unknown Member"}
                    </p>

                    <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-slate-200 sm:w-32">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-700 transition-all duration-700"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Prayer count */}
                <div className="shrink-0 text-right">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-black sm:px-3 ${
                      user.count === 5
                        ? "border-emerald-200 bg-emerald-100 text-emerald-800"
                        : "border-slate-200 bg-white text-emerald-800"
                    }`}
                  >
                    {user.count}/৫ ওয়াক্ত
                  </span>

                  <p className="mt-1 text-[10px] font-semibold text-slate-400">
                    {user.count === 5
                      ? "মাশাআল্লাহ!"
                      : `${5 - user.count} ওয়াক্ত বাকি`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-10 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
            <Users size={26} />
          </div>

          <h4 className="font-extrabold text-emerald-950">
            এখনো কোনো সদস্য নেই
          </h4>

          <p className="mt-1 text-xs text-slate-500">
            সদস্যরা যুক্ত হলে এখানে Leaderboard দেখা যাবে।
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="relative mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-[11px] font-semibold text-slate-400">
        <Sparkles size={13} className="text-amber-500" />
        নিয়মিত নামাজ আদায়ে এগিয়ে চলুন
      </div>
    </section>
  );
}
