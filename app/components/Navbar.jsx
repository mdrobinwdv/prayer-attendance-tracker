
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  Moon,
  Sun,
  Sparkles,
  LayoutDashboard,
  CalendarCheck,
  Users,
  Trophy,
  History,
  Clock3,
  ChevronDown,
  LogOut,
  UserRound,
  ShieldCheck,
  LogIn,
  Menu,
  X,
  Bell,
  Settings,
  Sunrise,
} from "lucide-react";

const navigation = [
  { name: "হোম", href: "/", icon: LayoutDashboard },
  { name: "হাজিরা", href: "/attendance", icon: CalendarCheck },
  { name: "সদস্য", href: "/members", icon: Users },
  { name: "লিডারবোর্ড", href: "/leaderboard", icon: Trophy },
  { name: "ইতিহাস", href: "/history", icon: History },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [liveTime, setLiveTime] = useState("");
  const [liveDate, setLiveDate] = useState("");
  const [currentPrayer, setCurrentPrayer] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // User information
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("prayerUser");
      setUser(savedUser ? JSON.parse(savedUser) : null);
    } catch {
      localStorage.removeItem("prayerUser");
      setUser(null);
    }
  }, [pathname]);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Bangladesh live clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();

      const time = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      }).format(now);

      const date = new Intl.DateTimeFormat("bn-BD", {
        timeZone: "Asia/Dhaka",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now);

      setLiveTime(time);
      setLiveDate(date);

      const hour = Number(
        new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Dhaka",
          hour: "2-digit",
          hourCycle: "h23",
        }).format(now)
      );

      // Approximate time category, not actual prayer timetable.
      if (hour >= 4 && hour < 6) {
        setCurrentPrayer("ফজর সময়");
      } else if (hour >= 6 && hour < 12) {
        setCurrentPrayer("সকাল");
      } else if (hour >= 12 && hour < 15) {
        setCurrentPrayer("যোহর সময়");
      } else if (hour >= 15 && hour < 18) {
        setCurrentPrayer("আসর সময়");
      } else if (hour >= 18 && hour < 19) {
        setCurrentPrayer("মাগরিব সময়");
      } else {
        setCurrentPrayer("এশা সময়");
      }
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);

    return () => clearInterval(interval);
  }, []);

  // Load theme
  useEffect(() => {
    const savedTheme = localStorage.getItem("prayerTheme");
    setDarkMode(savedTheme === "dark");
  }, []);

  // Update theme
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);

    localStorage.setItem(
      "prayerTheme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setNotificationOpen(false);
  }, [pathname]);

  // Lock background scrolling
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
        setNotificationOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  // Logout
  // Logout
const handleLogout = async () => {
  try {
    await fetch("/api/logout", {
      method: "POST",
    });
  } finally {
    localStorage.removeItem("prayerUser");

    setUser(null);
    setProfileOpen(false);
    setNotificationOpen(false);
    setMobileOpen(false);

    router.push("/login");
    router.refresh();
  }
};

  // Hide navbar on auth pages
  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const isActive = (href) => {
    if (href === "/") return pathname === "/";

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const userName = user?.name || user?.fullName || "ব্যবহারকারী";
  const userEmail = user?.email || "";

  const userImage =
    user?.photoURL ||
    user?.profilePicture ||
    user?.image ||
    "";

  // Navigation links
  // Admin Panel automatically appears in Desktop and Mobile navigation.
  const NavLinks = ({ mobile = false }) => (
    <>
      {navigation.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            tabIndex={mobile && !mobileOpen ? -1 : undefined}
            className={`group relative flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 ${
              active
                ? "bg-emerald-700 text-white shadow-lg shadow-emerald-950/15"
                : "text-emerald-950 hover:bg-emerald-50 hover:text-emerald-700 dark:text-emerald-50 dark:hover:bg-white/10"
            } ${mobile ? "w-full" : ""}`}
          >
            <Icon
              size={17}
              className={`transition-transform duration-300 ${
                active ? "scale-110" : "group-hover:scale-110"
              }`}
            />

            <span>{item.name}</span>

            {active && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-300" />
            )}
          </Link>
        );
      })}

      {/* Admin Panel - Only visible to admin */}
      {user?.role === "admin" && (
        <Link
          href="/admin"
          onClick={() => setMobileOpen(false)}
          tabIndex={mobile && !mobileOpen ? -1 : undefined}
          className={`group relative flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-all duration-300 ${
            isActive("/admin")
              ? "bg-amber-400 text-emerald-950 shadow-lg shadow-amber-500/20"
              : "border border-amber-400/60 bg-amber-400/15 text-amber-800 hover:bg-amber-400 hover:text-emerald-950 dark:text-amber-300 dark:hover:text-emerald-950"
          } ${mobile ? "w-full" : ""}`}
        >
          <ShieldCheck
            size={17}
            className="transition-transform duration-300 group-hover:scale-110"
          />

          <span>অ্যাডমিন</span>

          {isActive("/admin") && (
            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-950" />
          )}
        </Link>
      )}
    </>
  );

  return (
    <>
      {/* ================= HEADER ================= */}

      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? "border-b border-emerald-900/10 bg-white/95 shadow-xl shadow-emerald-950/5 backdrop-blur-2xl dark:border-white/10 dark:bg-[#022c22]/95"
            : "border-b border-emerald-900/5 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#022c22]/90"
        }`}
      >
        <div className="h-[3px] w-full bg-gradient-to-r from-emerald-950 via-amber-400 to-emerald-700" />

        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-[76px] items-center justify-between gap-4">

            {/* Logo */}
            <Link href="/" className="group flex shrink-0 items-center gap-3">
              <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-emerald-950 text-amber-300 shadow-lg shadow-emerald-900/20 transition-all duration-300 group-hover:rotate-3 group-hover:scale-105">
                <Moon size={25} fill="currentColor" strokeWidth={1.5} />

                <Sparkles
                  size={13}
                  className="absolute -right-1 -top-1 text-amber-400"
                />

                <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-amber-400 dark:border-[#022c22]" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-black tracking-tight text-emerald-950 dark:text-white sm:text-2xl">
                    সালাত{" "}
                    <span className="text-emerald-600 dark:text-emerald-400">
                      ট্র্যাকার
                    </span>
                  </h1>

                  <span className="hidden rounded-full border border-amber-300/70 bg-amber-50 px-2 py-0.5 text-[9px] font-black tracking-wider text-amber-700 sm:inline-block dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                    PREMIUM
                  </span>
                </div>

                <p className="hidden text-[10px] font-medium tracking-[2px] text-emerald-700/70 dark:text-emerald-300/70 sm:block">
                  BUILD YOUR PRAYER HABIT
                </p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-1 xl:flex">
              <NavLinks />
            </nav>

            {/* Right Side */}
            <div className="flex items-center gap-2">

              {/* Live Clock */}
              <div className="hidden items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/80 px-3 py-2 lg:flex dark:border-white/10 dark:bg-white/5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-800 text-amber-300">
                  <Clock3 size={18} />
                </div>

                <div>
                  <p className="text-sm font-black tabular-nums text-emerald-950 dark:text-white">
                    {liveTime}
                  </p>

                  <p className="text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                    {liveDate}
                  </p>
                </div>
              </div>

              {/* Current Time Category */}
              <div className="hidden rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 lg:block dark:border-amber-500/20 dark:bg-amber-500/10">
                <p className="text-[9px] font-bold text-amber-700 dark:text-amber-300">
                  বর্তমান সময়
                </p>

                <p className="text-xs font-black text-emerald-950 dark:text-amber-100">
                  {currentPrayer}
                </p>
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label="Toggle theme"
                title="থিম পরিবর্তন"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 bg-white text-emerald-800 transition-all duration-300 hover:-translate-y-0.5 hover:bg-amber-50 hover:text-amber-600 dark:border-white/10 dark:bg-white/5 dark:text-amber-300 dark:hover:bg-white/10"
              >
                {darkMode ? <Sun size={19} /> : <Moon size={19} />}
              </button>

              {/* Notifications */}
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationOpen(!notificationOpen);
                    setProfileOpen(false);
                  }}
                  aria-label="Notifications"
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 bg-white text-emerald-800 transition-all hover:bg-emerald-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                >
                  <Bell size={18} />

                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-amber-400 dark:border-[#022c22]" />
                </button>

                {notificationOpen && (
                  <div className="absolute right-0 top-14 z-[70] w-72 overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xl dark:border-white/10 dark:bg-[#064e3b]">
                    <div className="flex items-center justify-between border-b border-emerald-100 p-4 dark:border-white/10">
                      <h3 className="font-bold text-emerald-950 dark:text-white">
                        নোটিফিকেশন
                      </h3>

                      <Bell size={17} className="text-emerald-600 dark:text-emerald-300" />
                    </div>

                    <div className="p-6 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-white/10 dark:text-emerald-200">
                        <Bell size={21} />
                      </div>

                      <p className="text-sm font-semibold text-emerald-900 dark:text-white">
                        কোনো নতুন নোটিফিকেশন নেই
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-emerald-100/60">
                        নোটিফিকেশন সুবিধা এখনো চালু হয়নি।
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Desktop Profile */}
              {user ? (
                <div className="relative hidden sm:block">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(!profileOpen);
                      setNotificationOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-white p-1.5 pr-3 transition-all hover:border-emerald-300 hover:shadow-md dark:border-white/10 dark:bg-white/5"
                  >
                    {userImage ? (
                      <img
                        src={userImage}
                        alt="Profile"
                        className="h-9 w-9 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-emerald-900 text-sm font-black text-white">
                        {userName.charAt(0).toUpperCase()}
                      </div>
                    )}

                    <span className="hidden max-w-24 truncate text-xs font-bold text-emerald-950 md:block dark:text-white">
                      {userName}
                    </span>

                    <ChevronDown
                      size={15}
                      className={`text-emerald-700 transition-transform dark:text-emerald-300 ${
                        profileOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 top-14 z-[70] w-64 overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-2xl dark:border-white/10 dark:bg-[#064e3b]">
                      <div className="bg-gradient-to-br from-emerald-800 to-emerald-950 p-5 text-white">
                        <div className="flex items-center gap-3">
                          {userImage ? (
                            <img
                              src={userImage}
                              alt="Profile"
                              className="h-12 w-12 rounded-xl border-2 border-amber-300 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-lg font-black text-amber-300">
                              {userName.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate font-bold">{userName}</p>
                            <p className="truncate text-xs text-emerald-100">
                              {userEmail}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-1 text-[10px] font-bold text-amber-300">
                          <ShieldCheck size={12} />
                          {user.role || "Member"}
                        </div>
                      </div>

                      <div className="p-2">
                        <Link
                          href="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-emerald-950 transition hover:bg-emerald-50 dark:text-white dark:hover:bg-white/10"
                        >
                          <UserRound size={17} />
                          আমার প্রোফাইল
                        </Link>

                        <Link
                          href="/attendance"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-emerald-950 transition hover:bg-emerald-50 dark:text-white dark:hover:bg-white/10"
                        >
                          <CalendarCheck size={17} />
                          আমার হাজিরা
                        </Link>

                        <Link
                          href="/settings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-emerald-950 transition hover:bg-emerald-50 dark:text-white dark:hover:bg-white/10"
                        >
                          <Settings size={17} />
                          সেটিংস
                        </Link>

                        <div className="my-2 border-t border-emerald-100 dark:border-white/10" />

                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                        >
                          <LogOut size={17} />
                          লগআউট
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="hidden items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-800 to-emerald-950 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition-all hover:-translate-y-0.5 hover:shadow-xl sm:flex"
                >
                  <LogIn size={17} />
                  লগইন
                </Link>
              )}

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open mobile menu"
                aria-expanded={mobileOpen}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-800 text-white shadow-lg transition-all hover:bg-emerald-700 xl:hidden"
              >
                <Menu size={21} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ================= MOBILE SIDEBAR ================= */}

      <div
        className={`fixed inset-0 z-[100] xl:hidden transition-[visibility] duration-300 ${
          mobileOpen
            ? "visible pointer-events-auto"
            : "invisible pointer-events-none delay-300"
        }`}
      >
        {/* Overlay */}
        <button
          type="button"
          aria-label="Close sidebar overlay"
          tabIndex={mobileOpen ? 0 : -1}
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${
            mobileOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Sidebar */}
        <aside
          aria-label="Mobile navigation"
          aria-hidden={!mobileOpen}
          className={`absolute right-0 top-0 flex h-dvh w-[min(88vw,380px)] flex-col overflow-hidden border-l border-emerald-900/10 bg-white shadow-2xl transition-transform duration-300 ease-in-out dark:border-white/10 dark:bg-[#022C22] ${
            mobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          {/* Sidebar Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-emerald-100 bg-gradient-to-r from-emerald-900 to-emerald-800 p-5 dark:border-white/10">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-amber-300">
                <Moon size={24} />
              </div>

              <div>
                <h2 className="text-lg font-black text-white">
                  সালাত ট্র্যাকার
                </h2>

                <p className="text-[10px] tracking-widest text-emerald-200">
                  BUILD YOUR PRAYER HABIT
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              tabIndex={mobileOpen ? 0 : -1}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition duration-300 hover:rotate-90 hover:bg-white/20"
            >
              <X size={21} />
            </button>
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-5">

            {/* User Profile */}
            {user && (
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-3">
                  {userImage ? (
                    <img
                      src={userImage}
                      alt="Profile"
                      className="h-12 w-12 rounded-xl border-2 border-white object-cover shadow"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-950 text-lg font-black text-white">
                      {userName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-emerald-950 dark:text-white">
                      {userName}
                    </p>

                    <p className="truncate text-xs text-emerald-700 dark:text-emerald-300">
                      {userEmail || user.role || "Member"}
                    </p>
                  </div>

                  <ShieldCheck
                    size={20}
                    className="shrink-0 text-emerald-600 dark:text-emerald-300"
                  />
                </div>

                <div className="mt-3 inline-flex rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-[10px] font-bold text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
                  {user.role === "admin" ? "ADMIN" : "MEMBER"}
                </div>
              </div>
            )}

            {/* Live Clock */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-3 dark:border-white/10 dark:bg-white/5">
                <div className="mb-2 flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                  <Clock3 size={15} />
                  <span className="text-[10px] font-bold">
                    বাংলাদেশ সময়
                  </span>
                </div>

                <p className="text-sm font-black text-emerald-950 dark:text-white">
                  {liveTime}
                </p>

                <p className="mt-1 text-[10px] text-emerald-700 dark:text-emerald-300">
                  {liveDate}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/20 dark:bg-amber-500/10">
                <div className="mb-2 flex items-center gap-2 text-amber-700 dark:text-amber-300">
                  <Sunrise size={15} />
                  <span className="text-[10px] font-bold">
                    বর্তমান সময়
                  </span>
                </div>

                <p className="text-sm font-black text-emerald-950 dark:text-amber-100">
                  {currentPrayer}
                </p>
              </div>
            </div>

            {/* Navigation */}
            <div>
              <p className="mb-3 px-2 text-[10px] font-extrabold tracking-widest text-slate-400 dark:text-emerald-300/60">
                MAIN MENU
              </p>

              <nav className="space-y-1.5">
                <NavLinks mobile />
              </nav>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-xl border border-emerald-100 p-3 text-sm font-bold text-emerald-950 transition hover:bg-emerald-50 dark:border-white/10 dark:text-white dark:hover:bg-white/10"
            >
              <span className="flex items-center gap-3">
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                {darkMode ? "Light Mode" : "Dark Mode"}
              </span>

              <span className="text-xs text-emerald-600 dark:text-emerald-300">
                পরিবর্তন করুন
              </span>
            </button>

            {/* Profile and Logout */}
            {user ? (
              <div className="space-y-2">
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  tabIndex={mobileOpen ? 0 : -1}
                  className="flex items-center gap-3 rounded-xl border border-emerald-100 p-3 text-sm font-bold text-emerald-950 transition hover:bg-emerald-50 dark:border-white/10 dark:text-white dark:hover:bg-white/10"
                >
                  <UserRound size={18} />
                  আমার প্রোফাইল
                </Link>

                <Link
                  href="/settings"
                  onClick={() => setMobileOpen(false)}
                  tabIndex={mobileOpen ? 0 : -1}
                  className="flex items-center gap-3 rounded-xl border border-emerald-100 p-3 text-sm font-bold text-emerald-950 transition hover:bg-emerald-50 dark:border-white/10 dark:text-white dark:hover:bg-white/10"
                >
                  <Settings size={18} />
                  সেটিংস
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  tabIndex={mobileOpen ? 0 : -1}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-50 p-3 text-sm font-extrabold text-red-600 transition hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20"
                >
                  <LogOut size={18} />
                  লগআউট
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                tabIndex={mobileOpen ? 0 : -1}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-950 p-3.5 text-sm font-extrabold text-white shadow-lg"
              >
                <LogIn size={18} />
                লগইন করুন
              </Link>
            )}
          </div>

          {/* Sidebar Footer */}
          <div className="shrink-0 border-t border-emerald-100 bg-emerald-50/70 p-4 text-center dark:border-white/10 dark:bg-white/5">
            <p className="text-[10px] font-semibold tracking-wider text-emerald-700 dark:text-emerald-300">
              🕌 SALAT TRACKER • BUILD YOUR PRAYER HABIT
            </p>
          </div>
        </aside>
      </div>

      {/* Dropdown Outside Click */}
      {(profileOpen || notificationOpen) && (
        <button
          type="button"
          aria-label="Close dropdown"
          onClick={() => {
            setProfileOpen(false);
            setNotificationOpen(false);
          }}
          className="fixed inset-0 z-40 cursor-default"
        />
      )}
    </>
  );
}
