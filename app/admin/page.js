"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  ShieldCheck, Users, UserCheck, Clock, UserX, Search, RefreshCw,
  CheckCircle2, XCircle, Trash2, ArrowLeft, LayoutDashboard, Clock3,
  Mail, CalendarDays, Loader2, AlertCircle, MoonStar, ShieldAlert,
  Sparkles, ArrowUpRight, UserRound, Filter, X, ChevronLeft,
  ChevronRight, CalendarRange, BookOpen, TrendingUp,
} from "lucide-react";

const prayerList = [
  { key: "fajr", label: "ফজর" },
  { key: "dhuhr", label: "যোহর" },
  { key: "asr", label: "আসর" },
  { key: "maghrib", label: "মাগরিব" },
  { key: "isha", label: "এশা" },
];

function getCurrentMonth() {
  const date = new Date();
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
}

export default function AdminDashboard() {
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  // MONTHLY ATTENDANCE STATES
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [attendanceData, setAttendanceData] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState("");
  const [attendanceRetry, setAttendanceRetry] = useState(0);

  // FETCH USERS
  const fetchUsers = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    else setRefreshing(true);

    try {
      const res = await fetch("/api/admin/users", {
        method: "GET",
        cache: "no-store",
        credentials: "include",
      });

      const data = await res.json();

      if (res.status === 401 || res.status === 403) {
        router.replace("/login");
        return;
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "সদস্যদের তথ্য পাওয়া যায়নি।");
      }

      setUsers(Array.isArray(data.users) ? data.users : []);
    } catch (error) {
      console.error("Fetch Users Error:", error);
      setMessage(error.message || "সার্ভারে সমস্যা হয়েছে।");
      setMessageType("error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // NOTIFICATION
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // APPROVE / REJECT
  const handleStatusChange = async (userId, newStatus) => {
    const actionText =
      newStatus === "approved" ? "অনুমোদন" : "বাতিল";

    const confirmed = window.confirm(
      `আপনি কি এই সদস্যকে ${actionText} করতে চান?`
    );

    if (!confirmed) return;

    setActionLoading(userId);
    setMessage("");

    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          status: newStatus,
        }),
      });

      const data = await res.json();

      if (res.status === 401 || res.status === 403) {
        router.replace("/login");
        return;
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "স্ট্যাটাস পরিবর্তন করা যায়নি।");
      }

      setUsers((prev) =>
        prev.map((user) =>
          user._id === userId
            ? { ...user, status: newStatus }
            : user
        )
      );

      showMessage(
        newStatus === "approved"
          ? "সদস্য সফলভাবে Approved হয়েছে।"
          : "সদস্যের আবেদন Rejected হয়েছে।"
      );
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setActionLoading(null);
    }
  };

  // DELETE USER
  const handleDeleteUser = async (userId, userName) => {
    const confirmed = window.confirm(
      `আপনি কি নিশ্চিত "${userName}"-কে ডিলিট করতে চান? এই কাজটি ফিরিয়ে আনা যাবে না।`
    );

    if (!confirmed) return;

    setActionLoading(userId);
    setMessage("");

    try {
      const res = await fetch(
        `/api/admin/users?id=${encodeURIComponent(userId)}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await res.json();

      if (res.status === 401 || res.status === 403) {
        router.replace("/login");
        return;
      }

      if (!res.ok || !data.success) {
        throw new Error(data.message || "সদস্য ডিলিট করা যায়নি।");
      }

      setUsers((prev) =>
        prev.filter((user) => user._id !== userId)
      );

      if (selectedMember?._id === userId) {
        closeAttendance();
      }

      showMessage("সদস্য সফলভাবে ডিলিট করা হয়েছে।");
    } catch (error) {
      showMessage(error.message, "error");
    } finally {
      setActionLoading(null);
    }
  };

  // OPEN MEMBER ATTENDANCE
  const openAttendance = (user) => {
    setSelectedMember(user);
    setSelectedMonth(getCurrentMonth());
    setAttendanceData(null);
    setAttendanceError("");
  };

  // CLOSE MODAL
  const closeAttendance = () => {
    setSelectedMember(null);
    setAttendanceData(null);
    setAttendanceError("");
  };

  // FETCH MONTHLY ATTENDANCE
  useEffect(() => {
    if (!selectedMember?._id) return;

    let cancelled = false;

    async function fetchAttendance() {
      setAttendanceLoading(true);
      setAttendanceError("");
      setAttendanceData(null);

      try {
        const params = new URLSearchParams({
          userId: selectedMember._id,
          month: selectedMonth,
        });

        const res = await fetch(
          `/api/admin/member-history?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            credentials: "include",
          }
        );

        const data = await res.json();

        if (res.status === 401 || res.status === 403) {
          router.replace("/login");
          return;
        }

        if (!res.ok || !data.success) {
          throw new Error(
            data.message || "হাজিরার তথ্য পাওয়া যায়নি।"
          );
        }

        if (!cancelled) {
          setAttendanceData(data);
        }
      } catch (error) {
        if (!cancelled) {
          setAttendanceError(
            error.message || "সার্ভারে সমস্যা হয়েছে।"
          );
        }
      } finally {
        if (!cancelled) {
          setAttendanceLoading(false);
        }
      }
    }

    fetchAttendance();

    return () => {
      cancelled = true;
    };
  }, [selectedMember, selectedMonth, attendanceRetry, router]);

  // CHANGE MONTH
  const changeMonth = (direction) => {
    const [year, month] = selectedMonth.split("-").map(Number);

    const date = new Date(year, month - 1 + direction, 1);

    const newMonth = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    setSelectedMonth(newMonth);
  };

  // STATISTICS - ADMIN ACCOUNT INCLUDED
  const members = useMemo(() => users, [users]);

  const totalCount = members.length;

  const pendingCount = members.filter(
    (user) => user.status === "pending"
  ).length;

  const approvedCount = members.filter(
    (user) => user.status === "approved"
  ).length;

  const rejectedCount = members.filter(
    (user) => user.status === "rejected"
  ).length;

  // SEARCH + FILTER
  const filteredUsers = useMemo(() => {
    return members.filter((user) => {
      const matchesFilter =
        filter === "all" || user.status === filter;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        user.name?.toLowerCase().includes(searchText) ||
        user.email?.toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [members, filter, search]);

  const monthLabel = selectedMonth
    ? new Date(
        Number(selectedMonth.split("-")[0]),
        Number(selectedMonth.split("-")[1]) - 1,
        1
      ).toLocaleDateString("bn-BD", {
        month: "long",
        year: "numeric",
      })
    : "";

  // LOADING SCREEN
  if (loading) {
    return (
      <main className="min-h-screen bg-[#031b16] flex items-center justify-center px-4">
        <div className="text-center">
          <div className="relative mx-auto mb-6 w-20 h-20">
            <div className="absolute inset-0 rounded-3xl bg-amber-400/20 blur-xl animate-pulse" />
            <div className="relative w-full h-full rounded-3xl bg-gradient-to-br from-emerald-700 to-emerald-950 border border-amber-400/30 flex items-center justify-center shadow-2xl">
              <Loader2 className="w-9 h-9 text-amber-300 animate-spin" />
            </div>
          </div>

          <h2 className="text-xl font-bold text-white">
            Admin Dashboard
          </h2>

          <p className="text-emerald-300/70 text-sm mt-2">
            আপনার ড্যাশবোর্ড প্রস্তুত হচ্ছে...
          </p>

          <div className="w-40 h-1 bg-emerald-900 rounded-full mx-auto mt-6 overflow-hidden">
            <div className="h-full w-1/2 bg-gradient-to-r from-emerald-400 to-amber-300 rounded-full animate-pulse" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#031b16] text-white px-4 py-6 sm:px-6 lg:px-8">
      {/* BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute top-[35%] -right-40 w-96 h-96 rounded-full bg-amber-400/5 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 rounded-full bg-emerald-700/10 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "radial-gradient(#d6b76c 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* HEADER */}
        <header className="relative overflow-hidden rounded-[2rem] border border-emerald-500/20 bg-gradient-to-br from-[#075b43] via-[#064b38] to-[#03271e] p-6 sm:p-9 mb-8 shadow-[0_20px_80px_rgba(0,0,0,0.25)]">
          <div className="absolute -right-20 -top-28 w-80 h-80 rounded-full border border-amber-300/10" />
          <div className="absolute -right-10 -top-16 w-60 h-60 rounded-full border border-amber-300/10" />
          <div className="absolute right-20 bottom-[-100px] w-64 h-64 rounded-full bg-amber-300/10 blur-3xl" />

          <div className="relative flex flex-col lg:flex-row justify-between gap-7 lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-5">
                <div className="w-10 h-10 rounded-xl bg-amber-300/15 border border-amber-300/30 flex items-center justify-center">
                  <MoonStar className="w-5 h-5 text-amber-300" />
                </div>

                <span className="text-amber-300 text-xs font-extrabold tracking-[0.22em] uppercase">
                  Salat Tracker
                </span>

                <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider bg-amber-300/10 border border-amber-300/30 text-amber-200">
                  <ShieldCheck size={12} />
                  ADMIN ACCESS
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
                Admin Dashboard
              </h1>

              <p className="text-emerald-100/70 text-sm sm:text-base mt-3 max-w-xl">
                আপনার ওয়েবসাইট, সদস্যদের রেজিস্ট্রেশন এবং Account Status পরিচালনা করুন।
              </p>

              <div className="flex items-center gap-2 mt-5 text-xs text-emerald-200/60">
                <Sparkles size={14} className="text-amber-300" />
                <span>BUILD YOUR PRAYER HABIT</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => fetchUsers(false)}
                disabled={refreshing}
                className="group flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-white/10 border border-white/15 text-white font-semibold text-sm hover:bg-white/20 hover:border-amber-300/40 transition-all duration-300 disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={
                    refreshing
                      ? "animate-spin"
                      : "group-hover:rotate-180 transition-transform duration-500"
                  }
                />
                Refresh
              </button>

              <button
                onClick={() => router.push("/")}
                className="group flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-500 text-[#06291f] font-bold text-sm shadow-lg shadow-amber-900/20 hover:shadow-amber-400/20 hover:-translate-y-0.5 transition-all duration-300"
              >
                <ArrowLeft size={17} />
                Website
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </header>

        {/* ALERT MESSAGE */}
        {message && (
          <div
            role="alert"
            className={`mb-7 p-4 sm:px-5 rounded-2xl border backdrop-blur-xl flex items-center gap-3 ${
              messageType === "error"
                ? "bg-rose-500/10 border-rose-400/30 text-rose-200"
                : "bg-emerald-500/10 border-emerald-400/30 text-emerald-200"
            }`}
          >
            {messageType === "error" ? (
              <AlertCircle className="w-5 h-5 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            )}

            <p className="text-sm font-medium">{message}</p>

            <button
              onClick={() => setMessage("")}
              aria-label="Close message"
              className="ml-auto p-1 rounded-lg hover:bg-white/10"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* SECTION TITLE */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-center justify-center">
            <LayoutDashboard className="w-4 h-4 text-amber-300" />
          </div>

          <div>
            <h2 className="text-lg font-bold text-white">Overview</h2>
            <p className="text-xs text-emerald-300/60">
              আপনার সদস্যদের সারসংক্ষেপ
            </p>
          </div>
        </div>

        {/* STATISTICS */}
        <section className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-9">
          <StatCard
            title="মোট অ্যাকাউন্ট"
            value={totalCount}
            icon={Users}
            color="emerald"
            description="All registered accounts"
          />

          <StatCard
            title="Pending Requests"
            value={pendingCount}
            icon={Clock}
            color="amber"
            description="Waiting for approval"
          />

          <StatCard
            title="Approved Members"
            value={approvedCount}
            icon={UserCheck}
            color="green"
            description="Active members"
          />

          <StatCard
            title="Rejected Members"
            value={rejectedCount}
            icon={UserX}
            color="rose"
            description="Rejected requests"
          />
        </section>

        {/* MEMBER MANAGEMENT */}
        <section className="overflow-hidden rounded-[2rem] border border-emerald-500/20 bg-[#07372b]/80 backdrop-blur-2xl shadow-[0_20px_70px_rgba(0,0,0,0.2)]">
          {/* MANAGEMENT HEADER */}
          <div className="p-5 sm:p-7 border-b border-emerald-500/15">
            <div className="flex flex-col xl:flex-row justify-between gap-5 xl:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-300/10 border border-amber-300/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-amber-300" />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-white">
                      Member Management
                    </h2>
                    <p className="text-xs text-emerald-300/60 mt-1">
                      সদস্যের নামের উপর ক্লিক করে মাসিক হাজিরা দেখুন।
                    </p>
                  </div>
                </div>
              </div>

              {/* SEARCH */}
              <div className="relative w-full xl:max-w-sm">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-300/60" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="নাম অথবা ইমেইল দিয়ে খুঁজুন..."
                  className="w-full pl-11 pr-11 py-3.5 rounded-2xl bg-[#031f18]/80 border border-emerald-500/20 text-white text-sm outline-none focus:border-amber-400/60 focus:ring-4 focus:ring-amber-400/5 transition-all placeholder:text-emerald-300/40"
                />

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-300/60 hover:text-white"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>

            {/* FILTER */}
            <div className="flex items-center gap-2 mt-7 mb-3">
              <Filter size={14} className="text-amber-300" />
              <span className="text-xs text-emerald-300/70 font-semibold">
                FILTER MEMBERS
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { key: "all", label: "সব সদস্য", count: totalCount },
                { key: "pending", label: "Pending", count: pendingCount },
                { key: "approved", label: "Approved", count: approvedCount },
                { key: "rejected", label: "Rejected", count: rejectedCount },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 border ${
                    filter === tab.key
                      ? "bg-gradient-to-r from-amber-300 to-yellow-500 text-[#06291f] border-amber-300 shadow-lg"
                      : "bg-[#031f18]/70 text-emerald-200 border-emerald-500/20 hover:border-amber-300/40 hover:bg-emerald-900/50"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`min-w-6 h-6 px-1 rounded-lg flex items-center justify-center text-[10px] ${
                      filter === tab.key ? "bg-black/10" : "bg-white/10"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
                    {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[850px]">
              <thead>
                <tr className="bg-[#031f18]/80 text-emerald-200/70 text-[11px] uppercase tracking-[0.15em]">
                  <th className="px-6 py-5 font-bold">Member</th>
                  <th className="px-6 py-5 font-bold">Email Address</th>
                  <th className="px-6 py-5 font-bold">Registration</th>
                  <th className="px-6 py-5 font-bold">Status</th>
                  <th className="px-6 py-5 font-bold text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-emerald-500/10">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-3 text-emerald-300/60">
                        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/15 flex items-center justify-center">
                          <Users className="w-8 h-8 opacity-60" />
                        </div>

                        <p className="font-bold text-white">
                          কোনো সদস্য পাওয়া যায়নি।
                        </p>

                        <p className="text-xs">
                          Search অথবা Filter পরিবর্তন করে দেখুন।
                        </p>

                        {(search || filter !== "all") && (
                          <button
                            onClick={() => {
                              setSearch("");
                              setFilter("all");
                            }}
                            className="mt-2 text-xs font-bold text-amber-300 underline underline-offset-4"
                          >
                            Reset Filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      onClick={() => openAttendance(user)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") openAttendance(user);
                      }}
                      title="ক্লিক করে মাসিক হাজিরা দেখুন"
                      className="group cursor-pointer hover:bg-emerald-500/[0.08] transition-colors duration-300 focus:outline-none focus:bg-emerald-500/10"
                    >
                      {/* MEMBER */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="relative w-11 h-11 shrink-0 rounded-2xl bg-gradient-to-br from-amber-200 via-amber-400 to-yellow-600 flex items-center justify-center text-[#06291f] font-black text-lg shadow-lg group-hover:scale-105 transition-transform">
                            {user.name?.charAt(0)?.toUpperCase() || "U"}

                            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#07372b]" />
                          </div>

                          <div>
                            <p className="font-bold text-white group-hover:text-amber-200 transition-colors">
                              {user.name || "Unknown"}
                            </p>

                            <p className="text-[11px] text-emerald-300/50 mt-1 flex items-center gap-1">
                              <UserRound size={11} />
                              {user.role === "admin"
                                ? "Admin Account • নিজের হাজিরা"
                                : "হাজিরা দেখতে ক্লিক করুন"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* EMAIL */}
                      <td className="px-6 py-5 text-emerald-200/80 text-sm">
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-emerald-400/60 shrink-0" />
                          <span>{user.email}</span>
                        </div>
                      </td>

                      {/* DATE */}
                      <td className="px-6 py-5 text-emerald-200/70 text-sm">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="w-4 h-4 text-amber-300/70" />
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString("bn-BD")
                            : "N/A"}
                        </div>
                      </td>

                      {/* STATUS */}
                      <td className="px-6 py-5">
                        <StatusBadge status={user.status} />
                      </td>

                      {/* ACTIONS */}
                      <td className="px-6 py-5">
                        <div className="flex items-center justify-end gap-2">
                          {user.status !== "approved" && (
                            <button
                              disabled={actionLoading === user._id}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusChange(user._id, "approved");
                              }}
                              title="Approve Member"
                              aria-label="Approve Member"
                              className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all disabled:opacity-40"
                            >
                              {actionLoading === user._id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4" />
                              )}
                            </button>
                          )}

                          {user.status !== "rejected" && (
                            <button
                              disabled={actionLoading === user._id}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleStatusChange(user._id, "rejected");
                              }}
                              title="Reject Member"
                              aria-label="Reject Member"
                              className="p-2.5 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-400 hover:text-[#06291f] transition-all disabled:opacity-40"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            disabled={actionLoading === user._id}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteUser(user._id, user.name);
                            }}
                            title="Delete Member"
                            aria-label="Delete Member"
                            className="p-2.5 rounded-xl bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all disabled:opacity-40"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* TABLE FOOTER */}
          <div className="px-5 sm:px-7 py-5 border-t border-emerald-500/15 bg-[#031f18]/40 flex flex-col sm:flex-row justify-between gap-3 text-xs">
            <p className="text-emerald-300/60">
              Showing{" "}
              <span className="text-white font-bold">
                {filteredUsers.length}
              </span>{" "}
              of{" "}
              <span className="text-white font-bold">
                {totalCount}
              </span>{" "}
              accounts
            </p>

            <p className="flex items-center gap-2 text-emerald-300/70">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              Secure Admin Control Center
            </p>
          </div>
        </section>

        {/* MONTHLY ATTENDANCE MODAL */}
        {selectedMember && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-md"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeAttendance();
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="attendance-title"
              className="relative w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-[1.7rem] sm:rounded-[2rem] border border-emerald-400/20 bg-[#05271f] shadow-[0_25px_100px_rgba(0,0,0,0.6)] animate-in fade-in zoom-in-95 duration-200"
            >
              {/* MODAL HEADER */}
              <div className="sticky top-0 z-20 p-5 sm:p-7 bg-gradient-to-r from-[#075b43] to-[#063b2d] border-b border-emerald-400/20">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-amber-200 to-yellow-500 text-[#06291f] flex items-center justify-center text-xl font-black">
                      {selectedMember.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-amber-300 font-bold">
                        Member Prayer Report
                      </p>

                      <h2
                        id="attendance-title"
                        className="text-lg sm:text-2xl font-black text-white truncate mt-1"
                      >
                        {selectedMember.name}
                      </h2>

                      <p className="text-xs text-emerald-100/60 truncate mt-1">
                        {selectedMember.email}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={closeAttendance}
                    aria-label="Close attendance"
                    className="shrink-0 w-10 h-10 rounded-xl border border-white/15 bg-white/10 hover:bg-rose-500/20 hover:border-rose-400/40 flex items-center justify-center transition"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* MONTH SELECTOR */}
                <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-emerald-100">
                    <CalendarRange size={18} className="text-amber-300" />
                    <span className="text-sm font-bold">
                      মাসিক হাজিরা
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => changeMonth(-1)}
                      className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 hover:bg-white/20 flex items-center justify-center transition"
                      aria-label="Previous month"
                    >
                      <ChevronLeft size={19} />
                    </button>

                    <input
                      type="month"
                      value={selectedMonth}
                      onChange={(e) => {
                        if (e.target.value) {
                          setSelectedMonth(e.target.value);
                        }
                      }}
                      className="min-w-0 flex-1 sm:w-48 px-3 py-2.5 rounded-xl bg-[#031f18] border border-emerald-400/25 text-white text-sm outline-none focus:border-amber-300"
                    />

                    <button
                      onClick={() => changeMonth(1)}
                      className="w-10 h-10 rounded-xl bg-white/10 border border-white/10 hover:bg-white/20 flex items-center justify-center transition"
                      aria-label="Next month"
                    >
                      <ChevronRight size={19} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-7">
                <div className="mb-5 flex items-center gap-2">
                  <MoonStar size={17} className="text-amber-300" />
                  <h3 className="font-bold text-white">
                    {monthLabel} - Attendance Report
                  </h3>
                </div>

                {/* LOADING */}
                {attendanceLoading && (
                  <div className="py-20 flex flex-col items-center justify-center text-center">
                    <Loader2 className="w-10 h-10 text-amber-300 animate-spin mb-4" />
                    <p className="text-emerald-100 font-semibold">
                      হাজিরার তথ্য লোড হচ্ছে...
                    </p>
                    <p className="text-emerald-300/50 text-xs mt-2">
                      অনুগ্রহ করে অপেক্ষা করুন
                    </p>
                  </div>
                )}

                {/* ERROR */}
                {!attendanceLoading && attendanceError && (
                  <div className="py-14 text-center rounded-2xl border border-rose-400/20 bg-rose-500/5">
                    <AlertCircle className="w-10 h-10 text-rose-300 mx-auto mb-3" />
                    <p className="text-rose-200 font-semibold">
                      {attendanceError}
                    </p>

                    <button
                      onClick={() =>
                        setAttendanceRetry((prev) => prev + 1)
                      }
                      className="mt-4 px-5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-400/20 text-rose-200 text-sm"
                    >
                      আবার চেষ্টা করুন
                    </button>
                  </div>
                )}

                {/* REPORT DATA */}
                {!attendanceLoading &&
                  !attendanceError &&
                  attendanceData && (
                    <>
                      {/* SUMMARY CARDS */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
                        <AttendanceStat
                          label="মোট নামাজ"
                          value={attendanceData.statistics.totalPrayed}
                          suffix="ওয়াক্ত"
                          icon={BookOpen}
                          color="amber"
                        />

                        <AttendanceStat
                          label="হাজিরা দেওয়া দিন"
                          value={attendanceData.statistics.attendanceDays}
                          suffix="দিন"
                          icon={CalendarDays}
                          color="emerald"
                        />

                        <AttendanceStat
                          label="পাঁচ ওয়াক্ত পূর্ণ"
                          value={attendanceData.statistics.fullPrayerDays}
                          suffix="দিন"
                          icon={CheckCircle2}
                          color="green"
                        />

                        <AttendanceStat
                          label="সম্পন্নের হার"
                          value={attendanceData.statistics.completionPercentage}
                          suffix="%"
                          icon={TrendingUp}
                          color="blue"
                        />
                      </div>

                      {/* PRAYER SUMMARY */}
                      <div className="rounded-2xl border border-emerald-400/15 bg-[#031f18]/70 p-4 sm:p-5 mb-7">
                        <h3 className="text-sm font-bold text-white mb-4">
                          ওয়াক্ত অনুযায়ী মাসিক হিসাব
                        </h3>

                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                          {prayerList.map((prayer) => (
                            <div
                              key={prayer.key}
                              className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-center"
                            >
                              <p className="text-xs text-emerald-200/70">
                                {prayer.label}
                              </p>

                              <p className="text-xl font-black text-amber-300 mt-2">
                                {attendanceData.statistics.prayerSummary?.[prayer.key] ?? 0}
                              </p>

                              <p className="text-[10px] text-emerald-300/40 mt-1">
                                দিন
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* DAILY ATTENDANCE TABLE */}
                      <div className="rounded-2xl overflow-hidden border border-emerald-400/15">
                        <div className="p-4 bg-[#073b2d] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-white text-sm">
                              প্রতিদিনের নামাজের হাজিরা
                            </h3>

                            <p className="text-[11px] text-emerald-200/50 mt-1">
                              প্রতিদিন পাঁচ ওয়াক্তের বিস্তারিত অবস্থা
                            </p>
                          </div>

                          <span className="text-xs text-amber-300 font-bold">
                            {attendanceData.statistics.totalDays} দিন
                          </span>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full min-w-[650px] text-center">
                            <thead>
                              <tr className="bg-[#031f18] text-emerald-200/70 text-xs">
                                <th className="px-3 py-4 text-left">তারিখ</th>

                                {prayerList.map((prayer) => (
                                  <th key={prayer.key} className="px-3 py-4">
                                    {prayer.label}
                                  </th>
                                ))}

                                <th className="px-3 py-4">মোট</th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-emerald-400/10">
                              {attendanceData.dailyAttendance.map((day) => (
                                <tr
                                  key={day.date}
                                  className="hover:bg-emerald-400/[0.05] transition"
                                >
                                  <td className="px-3 py-3 text-left">
                                    <div className="font-bold text-white text-sm">
                                      {day.day}
                                    </div>

                                    <div className="text-[10px] text-emerald-300/40">
                                      {day.date}
                                    </div>
                                  </td>

                                  {prayerList.map((prayer) => {
                                    const done = day.prayers[prayer.key];

                                    return (
                                      <td
                                        key={prayer.key}
                                        className="px-3 py-3"
                                      >
                                        {done ? (
                                          <span className="inline-flex w-7 h-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-400/20">
                                            <CheckCircle2 size={16} />
                                          </span>
                                        ) : (
                                          <span className="inline-flex w-7 h-7 items-center justify-center rounded-lg bg-rose-500/10 text-rose-300/70 border border-rose-400/10">
                                            <X size={15} />
                                          </span>
                                        )}
                                      </td>
                                    );
                                  })}

                                  <td className="px-3 py-3">
                                    <span
                                      className={`inline-flex min-w-9 h-8 items-center justify-center rounded-lg text-xs font-black ${
                                        day.totalPrayed === 5
                                          ? "bg-emerald-500/20 text-emerald-300"
                                          : day.totalPrayed === 0
                                          ? "bg-rose-500/10 text-rose-300"
                                          : "bg-amber-400/10 text-amber-300"
                                      }`}
                                    >
                                      {day.totalPrayed}/5
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="p-4 bg-[#031f18]/80 border-t border-emerald-400/10 flex flex-wrap gap-4 text-[11px] text-emerald-200/60">
                          <span className="flex items-center gap-1.5">
                            <CheckCircle2 size={14} className="text-emerald-300" />
                            আদায় করা হয়েছে
                          </span>

                          <span className="flex items-center gap-1.5">
                            <X size={14} className="text-rose-300" />
                            আদায়ের রেকর্ড নেই
                          </span>
                        </div>
                      </div>
                    </>
                  )}
              </div>

              {/* MODAL FOOTER */}
              <div className="p-4 sm:px-7 border-t border-emerald-400/15 bg-[#031f18]/70 flex flex-col sm:flex-row justify-between items-center gap-3">
                <p className="text-[11px] text-emerald-300/50">
                  <ShieldCheck size={13} className="inline mr-1 text-amber-300" />
                  Admin Only • Private Member Report
                </p>

                <button
                  onClick={closeAttendance}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-500 text-[#06291f] font-bold text-sm hover:-translate-y-0.5 transition"
                >
                  বন্ধ করুন
                </button>
              </div>
            </section>
          </div>
        )}

        {/* FOOTER */}
        <footer className="text-center py-10 text-emerald-400/50 text-xs">
          <div className="flex justify-center items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <MoonStar className="w-4 h-4 text-amber-300" />
            </div>

            <span className="font-black tracking-[0.15em] text-emerald-200">
              SALAT TRACKER
            </span>

            <span className="text-[9px] px-2 py-1 rounded-full bg-amber-300/10 border border-amber-300/20 text-amber-300 font-bold">
              PREMIUM
            </span>
          </div>

          <p>
            © {new Date().getFullYear()} Salat Tracker. All rights reserved.
          </p>

          <p className="mt-2 text-emerald-500/50">
            Designed for a better prayer habit.
          </p>
        </footer>
      </div>
    </main>
  );
}

// STAT CARD
function StatCard({ title, value, icon: Icon, color, description }) {
  const colors = {
    emerald: {
      icon: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
      glow: "from-emerald-400/10",
      accent: "bg-emerald-400",
    },
    amber: {
      icon: "text-amber-300 bg-amber-400/10 border-amber-400/20",
      glow: "from-amber-400/10",
      accent: "bg-amber-400",
    },
    green: {
      icon: "text-green-300 bg-green-400/10 border-green-400/20",
      glow: "from-green-400/10",
      accent: "bg-green-400",
    },
    rose: {
      icon: "text-rose-300 bg-rose-400/10 border-rose-400/20",
      glow: "from-rose-400/10",
      accent: "bg-rose-400",
    },
  };

  const current = colors[color] || colors.emerald;

  return (
    <div className="group relative overflow-hidden rounded-[1.6rem] border border-emerald-500/20 bg-[#07372b]/80 backdrop-blur-xl p-5 sm:p-6 shadow-xl hover:-translate-y-1 hover:border-amber-300/30 transition-all duration-300">
      <div className={`absolute -right-10 -top-10 w-36 h-36 rounded-full bg-gradient-to-br ${current.glow} to-transparent blur-2xl opacity-70 group-hover:scale-125 transition-transform duration-500`} />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-emerald-200/70 text-xs sm:text-sm font-semibold">
            {title}
          </p>

          <h3 className="text-3xl sm:text-4xl font-black text-white mt-4 tracking-tight tabular-nums">
            {value}
          </h3>

          <p className="text-[10px] sm:text-xs text-emerald-300/50 mt-2">
            {description}
          </p>
        </div>

        <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border flex items-center justify-center ${current.icon} group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
          <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
        </div>
      </div>

      <div className={`absolute bottom-0 left-0 h-[3px] w-0 ${current.accent} group-hover:w-full transition-all duration-500`} />
    </div>
  );
}

// ATTENDANCE STAT CARD
function AttendanceStat({ label, value, suffix, icon: Icon, color }) {
  const colors = {
    amber: "text-amber-300 bg-amber-400/10 border-amber-400/20",
    emerald: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
    green: "text-green-300 bg-green-400/10 border-green-400/20",
    blue: "text-sky-300 bg-sky-400/10 border-sky-400/20",
  };

  return (
    <div className="rounded-2xl border border-emerald-400/15 bg-[#073b2d]/70 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] sm:text-xs text-emerald-100/60 font-medium">
          {label}
        </p>

        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${colors[color]}`}>
          <Icon size={17} />
        </div>
      </div>

      <p className="text-2xl sm:text-3xl font-black text-white mt-3 tabular-nums">
        {value ?? 0}
        <span className="text-xs font-semibold text-emerald-200/50 ml-1">
          {suffix}
        </span>
      </p>
    </div>
  );
}

// STATUS BADGE
function StatusBadge({ status }) {
  const config = {
    pending: {
      label: "Pending",
      className: "bg-amber-400/10 text-amber-300 border-amber-400/25",
      icon: Clock3,
    },
    approved: {
      label: "Approved",
      className: "bg-emerald-400/10 text-emerald-300 border-emerald-400/25",
      icon: CheckCircle2,
    },
    rejected: {
      label: "Rejected",
      className: "bg-rose-400/10 text-rose-300 border-rose-400/25",
      icon: XCircle,
    },
  };

  const current = config[status] || {
    label: status || "Unknown",
    className: "bg-gray-400/10 text-gray-300 border-gray-400/25",
    icon: ShieldAlert,
  };

  const Icon = current.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold tracking-wide ${current.className}`}>
      <Icon className="w-3.5 h-3.5" />
      {current.label}
    </span>
  );
}