
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Welcome from "../components/Welcome";
import PrayerCards from "../components/PrayerCards";
import PrayerTracker from "../components/PrayerTracker";
import { Loader2, AlertCircle } from "lucide-react";

export default function AttendancePage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [prayers, setPrayers] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [todayDate, setTodayDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingPrayer, setLoadingPrayer] = useState("");
  const [error, setError] = useState("");

  const isAdmin = user?.role === "admin";

  const myPrayer =
    prayers.find(
      (item) => String(item.userId) === String(user?.id || user?._id)
    ) || {};

  const fetchAttendance = useCallback(async (date) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/prayer?date=${encodeURIComponent(date)}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Attendance load failed");
      }

      setUsers(data.users || []);
      setPrayers(data.prayers || []);
    } catch (err) {
      setError(err.message || "Attendance load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("prayerUser");

    if (!storedUser) {
      router.replace("/login");
      return;
    }

    try {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);

      const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());

      setTodayDate(today);
      setSelectedDate(today);
    } catch {
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    if (selectedDate) {
      fetchAttendance(selectedDate);
    }
  }, [selectedDate, fetchAttendance]);

  async function handleTogglePrayer(prayerKey) {
    if (!user) return;

    if (selectedDate !== todayDate && !isAdmin) {
      setError("শুধুমাত্র আজকের হাজিরা দিতে পারবেন।");
      return;
    }

    try {
      setLoadingPrayer(prayerKey);
      setError("");

      const response = await fetch("/api/prayer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prayer: prayerKey,
          date: selectedDate,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Attendance update failed");
      }

      await fetchAttendance(selectedDate);
    } catch (err) {
      setError(err.message || "Attendance update failed");
    } finally {
      setLoadingPrayer("");
    }
  }

  async function handleAdminToggle(userId, prayerKey, value) {
    if (!isAdmin) return;

    try {
      setLoadingPrayer(`${userId}-${prayerKey}`);
      setError("");

      const response = await fetch("/api/prayer", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          prayer: prayerKey,
          value,
          date: selectedDate,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Admin update failed");
      }

      await fetchAttendance(selectedDate);
    } catch (err) {
      setError(err.message || "Admin update failed");
    } finally {
      setLoadingPrayer("");
    }
  }

  if (!user || !todayDate) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 px-4 py-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <Welcome
          user={user}
          todayDate={todayDate}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
        />

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
          </div>
        ) : (
          <>
            {selectedDate === todayDate && (
              <PrayerCards
                myPrayer={myPrayer}
                onTogglePrayer={handleTogglePrayer}
                loadingPrayer={loadingPrayer}
              />
            )}

            <PrayerTracker
              users={users}
              prayers={prayers}
              currentUser={user}
              onAdminToggle={handleAdminToggle}
            />
          </>
        )}
      </div>
    </main>
  );
}
