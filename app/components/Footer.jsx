"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MoonStar,
  Sparkles,
  Heart,
  ArrowUp,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

const quickLinks = [
  { name: "হোম", href: "/" },
  { name: "হাজিরা", href: "/attendance" },
  { name: "সদস্য", href: "/members" },
  { name: "লিডারবোর্ড", href: "/leaderboard" },
  { name: "ইতিহাস", href: "/history" },
];

export default function Footer() {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  // লগইন ও রেজিস্ট্রেশন পেজে ফুটার লুকানো
  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="relative overflow-hidden border-t border-emerald-800/20 bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#022C22] text-white">
      {/* Decorative Background */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full border-[35px] border-white/[0.025]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-emerald-400/[0.06] blur-3xl" />

      <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-amber-400 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10 lg:py-16">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="group inline-flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/30 bg-gradient-to-br from-emerald-600 to-emerald-950 text-amber-300 shadow-xl transition-all duration-300 group-hover:rotate-3 group-hover:scale-105">
                <MoonStar size={30} strokeWidth={1.6} />
              </div>

              <div>
                <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                  সালাত <span className="text-amber-300">ট্র্যাকার</span>
                </h2>

                <p className="mt-1 text-[9px] font-bold tracking-[3px] text-emerald-200/70">
                  BUILD YOUR PRAYER HABIT
                </p>
              </div>
            </Link>

            <p className="mt-6 max-w-md text-sm leading-7 text-emerald-100/75">
              প্রতিদিনের পাঁচ ওয়াক্ত সালাতের অভ্যাস গড়ে তুলুন।
              নিজের অগ্রগতি দেখুন, নিয়মিত থাকুন এবং একটি সুন্দর
              সালাতভিত্তিক কমিউনিটির অংশ হোন।
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.07] px-4 py-3">
              <Sparkles size={17} className="text-amber-300" />
              <span className="text-xs font-semibold text-amber-100">
                প্রতিদিন একটু একটু করে আরও নিয়মিত হোন
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <div className="mb-6 flex items-center gap-2">
              <div className="h-6 w-1 rounded-full bg-amber-400" />
              <h3 className="text-base font-black text-white">
                গুরুত্বপূর্ণ লিংক
              </h3>
            </div>

            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-emerald-100/70 transition-all duration-300 hover:translate-x-1 hover:text-amber-300"
                  >
                    <ChevronRight
                      size={15}
                      className="text-amber-400 transition-transform group-hover:translate-x-1"
                    />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <div className="mb-6 flex items-center gap-2">
              <div className="h-6 w-1 rounded-full bg-amber-400" />
              <h3 className="text-base font-black text-white">
                আমাদের সম্পর্কে
              </h3>
            </div>

            <p className="text-sm leading-7 text-emerald-100/70">
              সালাত ট্র্যাকার একটি ব্যক্তিগত ও কমিউনিটি সালাত
              ট্র্যাকিং প্ল্যাটফর্ম। এর উদ্দেশ্য নিয়মিত সালাত
              আদায়ের অভ্যাস গড়ে তুলতে সহায়তা করা।
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-emerald-200/80">
              <ShieldCheck size={16} className="text-amber-300" />
              আপনার অগ্রগতি, আপনার দায়িত্ব
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-emerald-300/25 to-transparent" />

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-5 py-7 text-center sm:flex-row sm:text-left">
          <div>
            <p className="text-xs font-medium text-emerald-100/70">
              © {currentYear}{" "}
              <span className="font-black text-white">সালাত ট্র্যাকার</span>.
              সর্বস্বত্ব সংরক্ষিত।
            </p>

            <p className="mt-2 flex flex-wrap items-center justify-center gap-1 text-[11px] text-emerald-200/50 sm:justify-start">
              Made with
              <Heart size={12} className="fill-rose-400 text-rose-400" />
              for a better daily habit.
            </p>
          </div>

          {/* Social Links */}
          <div className="flex items-center gap-3">
            <span className="mr-1 text-[10px] font-bold uppercase tracking-widest text-emerald-200/50">
              Connect
            </span>

            <a
              href="https://facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-sm font-black text-emerald-100 transition-all duration-300 hover:-translate-y-1 hover:bg-amber-300 hover:text-emerald-950"
            >
              f
            </a>

            <a
              href="https://instagram.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-sm font-black text-emerald-100 transition-all duration-300 hover:-translate-y-1 hover:bg-amber-300 hover:text-emerald-950"
            >
              ig
            </a>

            <a
              href="https://github.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-sm font-black text-emerald-100 transition-all duration-300 hover:-translate-y-1 hover:bg-amber-300 hover:text-emerald-950"
            >
              gh
            </a>
          </div>

          {/* Back To Top */}
          <button
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group flex items-center gap-2 rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-2.5 text-xs font-bold text-amber-200 transition-all duration-300 hover:-translate-y-1 hover:bg-amber-300 hover:text-emerald-950"
          >
            উপরে যান
            <ArrowUp
              size={15}
              className="transition-transform duration-300 group-hover:-translate-y-1"
            />
          </button>
        </div>
      </div>

      <div className="h-1 w-full bg-gradient-to-r from-emerald-950 via-amber-400 to-emerald-950" />
    </footer>
  );
}
