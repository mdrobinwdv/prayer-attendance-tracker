
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Trophy,
  Medal,
  Crown,
  Users,
  Loader2,
  AlertCircle,
} from "lucide-react";

export default function LeaderboardPage() {
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [allPrayers, setAllPrayers] = useState([]);
  const [period, setPeriod] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("prayerUser");

    if (!storedUser) {
      router.replace("/login");
      return;
    }

    fetchLeaderboard();
  }, [router]);

  async function fetchLeaderboard() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/prayer?mode=leaderboard");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Leaderboard load failed");
      }

      setUsers(data.users || []);
      setAllPrayers(data.allPrayers || []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function getAttendance(user) {
    const now = new Date();
    const today = now.toISOString().split("T")[0];

    const filteredPrayers = allPrayers.filter((prayer) => {
      if (String(prayer.userId) !== String(user._id)) return false;

      const prayerDate = String(prayer.date).slice(0, 10);

      if (period === "today") return prayerDate === today;

      const date = new Date(`${prayerDate}T00:00:00`);
      const current = new Date(`${today}T00:00:00`);
      const difference = Math.floor(
        (current - date) / (1000 * 60 * 60 * 24)
      );

      if (period === "week") return difference >= 0 && difference < 7;
      if (period === "month") return difference >= 0 && difference < 30;

      return true;
    });

    return filteredPrayers.reduce((total, prayer) => {
      return (
        total +
        ["fajr", "dhuhr", "asr", "maghrib", "isha"].filter(
          (key) => prayer[key] === true
        ).length
      );
    }, 0);
  }

  const rankedUsers = [...users]
    .map((user) => ({
      ...user,
      totalAttendance: getAttendance(user),
    }))
    .sort((a, b) => b.totalAttendance - a.totalAttendance);

  const medals = ["🥇", "🥈", "🥉"];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Trophy size={34} />
          </div>

          <h1 className="text-3xl font-bold text-emerald-950 md:text-4xl">
            Prayer Leaderboard
          </h1>

          <p className="mt-2 text-gray-500">
            নিয়মিত সালাত আদায়ে এগিয়ে থাকা সদস্যদের তালিকা
          </p>
        </div>

        <div className="mb-6 flex flex-wrap justify-center gap-2">
          {[
            { label: "সর্বমোট", value: "all" },
            { label: "আজ", value: "today" },
            { label: "৭ দিন", value: "week" },
            { label: "৩০ দিন", value: "month" },
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => setPeriod(item.value)}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${
                period === item.value
                  ? "bg-emerald-700 text-white shadow-lg"
                  : "bg-white text-gray-600 hover:bg-emerald-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        <div className="mb-5 flex items-center justify-between rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm text-gray-500">মোট সদস্য</p>
            <h2 className="mt-1 text-2xl font-bold text-emerald-900">
              {users.length}
            </h2>
          </div>

          <Users className="text-emerald-600" size={30} />
        </div>

        <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-lg">
          <div className="border-b border-emerald-100 bg-emerald-900 px-5 py-4 text-white">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Medal size={22} />
              সদস্যদের র‍্যাঙ্কিং
            </h2>
          </div>

          {rankedUsers.length === 0 ? (
            <div className="p-10 text-center text-gray-500">
              এখনো কোনো সদস্য পাওয়া যায়নি।
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {rankedUsers.map((user, index) => (
                <div
                  key={user._id}
                  className="flex items-center gap-3 px-4 py-4 transition hover:bg-emerald-50 sm:gap-5 sm:px-6"
                >
                  <div className="w-9 text-center text-xl font-bold">
                    {medals[index] || `#${index + 1}`}
                  </div>

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
                    {(user.name || "U").charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-gray-800">
                      {user.name || "Unknown User"}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {user.role || "Member"}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-bold text-emerald-700">
                      {user.totalAttendance}
                    </p>
                    <p className="text-xs text-gray-500">নামাজ</p>
                  </div>

                  {index === 0 && (
                    <Crown
                      className="hidden text-amber-500 sm:block"
                      size={25}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-gray-400">
          এই তালিকা সংরক্ষিত হাজিরার তথ্য অনুযায়ী সাজানো হয়েছে।
        </p>
      </div>
    </main>
  );
}
