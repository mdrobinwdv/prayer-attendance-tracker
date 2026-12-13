
"use client";

import {
  Users,
  ShieldCheck,
  UserRound,
  Crown,
  Sparkles,
} from "lucide-react";

export default function Members({ users = [] }) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] mb-5 border border-emerald-900/10 bg-white p-5 shadow-[0_15px_45px_-18px_rgba(6,78,59,0.14)] sm:p-7">

      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-50 blur-3xl" />

      {/* Header */}
      <div className="relative mb-6 flex items-center justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
              <Users size={19} />
            </div>

            <h3 className="text-lg font-black text-emerald-950">
              জামাতের সদস্যবৃন্দ
            </h3>
          </div>

          <p className="text-xs text-slate-500">
            আমাদের কমিউনিটির সকল সদস্য
          </p>
        </div>

        <div className="shrink-0 rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-center">
          <p className="text-xl font-black leading-none text-emerald-800">
            {users.length}
          </p>
          <p className="mt-1 text-[10px] font-bold text-emerald-700">
            সদস্য
          </p>
        </div>
      </div>

      {/* Members Grid */}
      {users.length > 0 ? (
        <div className="relative grid max-h-[340px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">

          {users.map((user) => {
            const isAdmin = user.role === "admin";

            const photo =
              user.photoURL ||
              user.profilePicture ||
              user.image;

            return (
              <div
                key={user._id}
                className="group flex min-w-0 items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50/50 hover:shadow-md"
              >
                {/* Profile */}
                <div className="relative shrink-0">
                  {photo ? (
                    <img
                      src={photo}
                      alt={user.name || "Member"}
                      className="h-11 w-11 rounded-full border-2 border-white object-cover shadow-sm"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-emerald-600 to-emerald-900 text-sm font-black text-white shadow-sm">
                      {(user.name || "U").charAt(0).toUpperCase()}
                    </div>
                  )}

                  {isAdmin && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-emerald-950">
                      <Crown size={11} />
                    </span>
                  )}
                </div>

                {/* Name and role */}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-slate-800 transition-colors group-hover:text-emerald-800">
                    {user.name || "Unknown Member"}
                  </p>

                  <div className="mt-1">
                    {isAdmin ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                        <ShieldCheck size={11} />
                        অ্যাডমিন
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-white px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <UserRound size={11} />
                        সদস্য
                      </span>
                    )}
                  </div>
                </div>

                {/* Status indicator */}
                <div className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
              </div>
            );
          })}
        </div>
      ) : (
        <div className="relative rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-10 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
            <Users size={26} />
          </div>

          <h4 className="font-extrabold text-emerald-950">
            এখনো কোনো সদস্য নেই
          </h4>

          <p className="mt-1 text-xs text-slate-500">
            সদস্যরা রেজিস্ট্রেশন করলে এখানে দেখা যাবে।
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="relative mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-[11px] font-semibold text-slate-400">
        <Sparkles size={13} className="text-amber-500" />
        একসাথে এগিয়ে চলুন, নিয়মিত নামাজ আদায় করুন
      </div>
    </section>
  );
}
