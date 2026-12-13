
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ClipboardList,
  Check,
  X,
  Crown,
  Users,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

const PRAYERS = [
  { key: "fajr", label: "ফজর", english: "FAJR", icon: "🌅" },
  { key: "dhuhr", label: "যোহর", english: "DHUHR", icon: "☀️" },
  { key: "asr", label: "আসর", english: "ASR", icon: "🌤️" },
  { key: "maghrib", label: "মাগরিব", english: "MAGHRIB", icon: "🌇" },
  { key: "isha", label: "এশা", english: "ISHA", icon: "🌙" },
];

export default function PrayerTracker({
  users = [],
  prayers = [],
  currentUser,
  onAdminToggle,
}) {
  const [search, setSearch] = useState("");

  const isAdmin = currentUser?.role === "admin";

  const getUserPrayer = (userId) => {
    return (
      prayers.find(
        (prayer) => String(prayer.userId) === String(userId)
      ) || {}
    );
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) =>
      user.name?.toLowerCase().includes(search.toLowerCase().trim())
    );
  }, [users, search]);

  return (
    <section className="mb-8 overflow-hidden rounded-[2rem] border border-emerald-900/10 bg-white shadow-[0_15px_45px_-18px_rgba(6,78,59,0.16)]">

      {/* Header */}
      <div className="border-b border-slate-100 p-5 sm:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                <ClipboardList size={21} />
              </div>

              <div>
                <h2 className="text-xl font-black text-emerald-950 sm:text-2xl">
                  দৈনিক নামাজ তালিকা
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  সকল সদস্যের আজকের নামাজের অবস্থা
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2">
              {isAdmin ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800">
                  <ShieldCheck size={12} />
                  Admin Control
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                  <Users size={12} />
                  Community Attendance
                </span>
              )}
            </div>
          </div>

          {/* Search */}
          <div className="relative w-full md:max-w-xs">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              placeholder="সদস্যের নাম খুঁজুন..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2">
            <Users size={15} className="text-emerald-700" />
            <span className="text-xs font-bold text-emerald-800">
              মোট সদস্য: {users.length} জন
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2">
            <Sparkles size={15} className="text-amber-600" />
            <span className="text-xs font-bold text-amber-800">
              প্রদর্শিত: {filteredUsers.length} জন
            </span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">

          <thead>
            <tr className="border-b border-slate-100 bg-[#F7FAF8] text-[11px] font-extrabold tracking-wide text-emerald-900/70">
              <th className="px-5 py-4 sm:px-7">
                সদস্য
              </th>

              {PRAYERS.map((prayer) => (
                <th
                  key={prayer.key}
                  className="px-3 py-4 text-center"
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-base">{prayer.icon}</span>
                    <span>{prayer.label}</span>
                  </div>
                </th>
              ))}

              <th className="px-5 py-4 text-center">
                মোট
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm">

            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => {
                const record = getUserPrayer(user._id);

                const total = PRAYERS.filter(
                  (prayer) => record[prayer.key] === true
                ).length;

                const photo =
                  user.photoURL ||
                  user.profilePicture ||
                  user.image;

                return (
                  <tr
                    key={user._id}
                    className="transition-colors duration-200 hover:bg-emerald-50/40"
                  >
                    {/* Member */}
                    <td className="whitespace-nowrap px-5 py-4 sm:px-7">
                      <div className="flex items-center gap-3">

                        {photo ? (
                          <img
                            src={photo}
                            alt={user.name || "Member"}
                            className="h-10 w-10 shrink-0 rounded-full border-2 border-white object-cover shadow-sm"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-emerald-900 text-xs font-black text-white shadow-sm">
                            {(user.name || "U").charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 font-extrabold text-slate-800">
                            {user.name || "Unknown"}

                            {user.role === "admin" && (
                              <Crown
                                size={13}
                                className="shrink-0 text-amber-500"
                              />
                            )}
                          </p>

                          <p className="mt-0.5 text-[10px] font-semibold text-slate-400">
                            {user.role === "admin" ? "অ্যাডমিন" : "সদস্য"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Prayer Status */}
                    {PRAYERS.map((prayer) => {
                      const checked = record[prayer.key] === true;

                      return (
                        <td
                          key={prayer.key}
                          className="px-3 py-4 text-center"
                        >
                          {isAdmin ? (
                            <button
                              type="button"
                              onClick={() =>
                                onAdminToggle?.(
                                  user._id,
                                  prayer.key,
                                  !checked
                                )
                              }
                              title={`${prayer.label} Attendance পরিবর্তন করুন`}
                              aria-label={`${user.name} - ${prayer.label} - ${checked ? "সম্পন্ন" : "অসম্পন্ন"}`}
                              className={`mx-auto flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-200 hover:scale-110 active:scale-90 ${
                                checked
                                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700"
                                  : "border border-slate-200 bg-slate-100 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500"
                              }`}
                            >
                              {checked ? (
                                <Check size={17} strokeWidth={3} />
                              ) : (
                                <X size={15} />
                              )}
                            </button>
                          ) : (
                            <span
                              className={`mx-auto flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black ${
                                checked
                                  ? "border border-emerald-200 bg-emerald-100 text-emerald-700"
                                  : "bg-slate-100 text-slate-400"
                              }`}
                            >
                              {checked ? (
                                <Check size={16} strokeWidth={3} />
                              ) : (
                                "—"
                              )}
                            </span>
                          )}
                        </td>
                      );
                    })}

                    {/* Total */}
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-black ${
                          total === 5
                            ? "border-amber-200 bg-amber-100 text-amber-800"
                            : total >= 3
                              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                              : "border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        {total === 5 && "⭐"}
                        {total}/৫
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <Users size={25} />
                  </div>

                  <h3 className="mt-3 font-extrabold text-emerald-950">
                    {search
                      ? "কোনো সদস্য পাওয়া যায়নি"
                      : "এখনো কোনো সদস্য নেই"}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {search
                      ? "অন্য নাম দিয়ে আবার খুঁজে দেখুন।"
                      : "সদস্য যুক্ত হলে এখানে দেখা যাবে।"}
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-7">
        <p className="text-[11px] font-semibold text-slate-500">
          মোট {filteredUsers.length} জন সদস্য দেখানো হচ্ছে
        </p>

        <div className="flex items-center gap-3 text-[10px] font-bold">
          <span className="flex items-center gap-1 text-emerald-700">
            <span className="h-2.5 w-2.5 rounded-md bg-emerald-600" />
            সম্পন্ন
          </span>

          <span className="flex items-center gap-1 text-slate-500">
            <span className="h-2.5 w-2.5 rounded-md bg-slate-300" />
            অসম্পন্ন
          </span>
        </div>
      </div>
    </section>
  );
}
