"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Welcome from "./components/Welcome";
import DailyReminder from "./components/DailyReminder";
import PrayerCards from "./components/PrayerCards";
import PrayerTracker from "./components/PrayerTracker";
import Leaderboard from "./components/Leaderboard";
import Members from "./components/Members";

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [prayers, setPrayers] = useState([]);
  const [todayDate, setTodayDate] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [loadingPrayer, setLoadingPrayer] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchData = useCallback(async (dateParam = "") => {
    const url = dateParam ? `/api/prayer?date=${dateParam}` : "/api/prayer";
    const res = await fetch(url);
    const data = await res.json();
    if (data.success) {
      setUsers(data.users);
      setPrayers(data.prayers);
      if (!dateParam) {
        setTodayDate(data.date);
        setSelectedDate(data.date);
      }
    }
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("prayerUser");
    if (!stored) {
      router.push("/login");
      return;
    }
    const parsedUser = JSON.parse(stored);
    setUser(parsedUser);
    fetchData();
  }, [router, fetchData]);

  useEffect(() => {
    if (user?.role === "admin" && selectedDate) {
      fetchData(selectedDate);
    }
  }, [selectedDate, user, fetchData]);

  const handleTogglePrayer = async (prayerName) => {
    setLoadingPrayer(prayerName);
    const res = await fetch("/api/prayer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentUserId: user.id,
        targetUserId: user.id,
        prayerName,
        status: true,
      }),
    });
    const data = await res.json();
    setLoadingPrayer(null);

    if (data.success) {
      showToast("মাশাআল্লাহ! নামাজের অ্যাটেনডেন্স সংরক্ষিত হয়েছে।");
      fetchData(selectedDate);
    } else {
      showToast(data.message, "error");
    }
  };

  const handleAdminToggle = async (targetUserId, prayerName, newStatus) => {
    const res = await fetch("/api/prayer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentUserId: user.id,
        targetUserId,
        prayerName,
        status: newStatus,
        customDate: selectedDate,
      }),
    });
    const data = await res.json();
    if (data.success) {
      showToast("অ্যাডমিন আপডেট সফল হয়েছে!");
      fetchData(selectedDate);
    } else {
      showToast(data.message, "error");
    }
  };

  if (!user) return null;

  const myPrayer = prayers.find((p) => p.userId === user.id) || {};

  return (
    <div className="max-w-6xl mg-5 w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
      {/* Custom Floating Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-2xl shadow-2xl border text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-bounce ${
            toast.type === "error"
              ? "bg-rose-600 text-white border-rose-500"
              : "bg-emerald-900 text-white border-emerald-700"
          }`}
        >
          <span>{toast.type === "error" ? "⚠️" : "✅"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      <Welcome
        user={user}
        todayDate={todayDate}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        myPrayer={myPrayer}
      />

      <DailyReminder users={users} prayers={prayers} />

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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Leaderboard users={users} prayers={prayers} />
        <Members users={users} />
      </div>
    </div>
  );
}
