
"use client";

import { useEffect, useMemo, useState } from "react";

import {
  BookOpen,
  Sparkles,
  TrendingUp,
  Users,
  CheckCircle2,
  MoonStar,
  Star,
} from "lucide-react";

// হাদিসের তালিকা
// হাদিসের তালিকা — মোট ২৬টি
const hadithList = [
  {
    text: "তোমাদের মধ্যে সর্বোত্তম সেই ব্যক্তি, যে কুরআন শেখে এবং অন্যকে শেখায়।",
    reference: "সহিহ বুখারি • ৫০২৭",
    source: "সহিহ বুখারি",
  },
  {
    text: "যে ব্যক্তি আল্লাহ ও শেষ দিনের প্রতি বিশ্বাস রাখে, সে যেন ভালো কথা বলে অথবা নীরব থাকে।",
    reference: "সহিহ বুখারি • ৬০১৮",
    source: "সহিহ বুখারি",
  },
  {
    text: "পবিত্রতা ঈমানের অর্ধেক।",
    reference: "সহিহ মুসলিম • ২২৩",
    source: "সহিহ মুসলিম",
  },
  {
    text: "সহজ করো, কঠিন করো না; সুসংবাদ দাও, বিরক্তি সৃষ্টি করো না।",
    reference: "সহিহ বুখারি • ৬৯",
    source: "সহিহ বুখারি",
  },
  {
    text: "কোনো ভালো কাজকে তুচ্ছ মনে করো না, এমনকি হাসিমুখে তোমার ভাইয়ের সঙ্গে সাক্ষাৎ করাকেও।",
    reference: "সহিহ মুসলিম • ২৬২৬",
    source: "সহিহ মুসলিম",
  },
  {
    text: "আল্লাহর কাছে সবচেয়ে প্রিয় আমল হলো যা নিয়মিত করা হয়, যদিও তা অল্প হয়।",
    reference: "সহিহ বুখারি • ৬৪৬৪",
    source: "সহিহ বুখারি",
  },

  // নতুন ২০টি হাদিস
  {
    text: "নিশ্চয়ই কাজের ফলাফল নিয়তের ওপর নির্ভরশীল।",
    reference: "সহিহ বুখারি • ১",
    source: "সহিহ বুখারি",
  },
  {
    text: "তোমাদের কেউ প্রকৃত মুমিন হতে পারবে না, যতক্ষণ না সে নিজের জন্য যা পছন্দ করে, তার ভাইয়ের জন্যও তা পছন্দ করে।",
    reference: "সহিহ বুখারি • ১৩",
    source: "সহিহ বুখারি",
  },
  {
    text: "মুসলিম সেই ব্যক্তি, যার জিহ্বা ও হাত থেকে অন্য মুসলিম নিরাপদ থাকে।",
    reference: "সহিহ বুখারি • ১০",
    source: "সহিহ বুখারি",
  },
  {
    text: "লজ্জাশীলতা ঈমানের একটি শাখা।",
    reference: "সহিহ বুখারি • ৯",
    source: "সহিহ বুখারি",
  },
  {
    text: "দ্বীন হলো কল্যাণকামিতা।",
    reference: "সহিহ মুসলিম • ৫৫",
    source: "সহিহ মুসলিম",
  },
  {
    text: "যে ব্যক্তি মানুষের প্রতি দয়া করে না, আল্লাহও তার প্রতি দয়া করেন না।",
    reference: "সহিহ বুখারি • ৬০১৩",
    source: "সহিহ বুখারি",
  },
  {
    text: "তোমাদের মধ্যে সেই ব্যক্তি উত্তম, যার চরিত্র সবচেয়ে সুন্দর।",
    reference: "সহিহ বুখারি • ৩৫৫৯",
    source: "সহিহ বুখারি",
  },
  {
    text: "প্রকৃত শক্তিশালী সে নয়, যে কুস্তিতে অন্যকে পরাজিত করে; বরং সে, যে রাগের সময় নিজেকে নিয়ন্ত্রণ করে।",
    reference: "সহিহ বুখারি • ৬১১৪",
    source: "সহিহ বুখারি",
  },
  {
    text: "যে ব্যক্তি কোনো মুমিনের দুনিয়ার একটি কষ্ট দূর করে, আল্লাহ কিয়ামতের দিনের তার একটি কষ্ট দূর করবেন।",
    reference: "সহিহ মুসলিম • ২৬৯৯",
    source: "সহিহ মুসলিম",
  },
  {
    text: "আল্লাহ সুন্দর, তিনি সৌন্দর্য ভালোবাসেন।",
    reference: "সহিহ মুসলিম • ৯১",
    source: "সহিহ মুসলিম",
  },
  {
    text: "তোমরা পরস্পর হিংসা করো না, বিদ্বেষ পোষণ করো না এবং সম্পর্ক ছিন্ন করো না।",
    reference: "সহিহ মুসলিম • ২৫৫৯",
    source: "সহিহ মুসলিম",
  },
  {
    text: "যে ব্যক্তি আল্লাহর পথে একটি মসজিদ নির্মাণ করে, আল্লাহ তার জন্য জান্নাতে একটি ঘর নির্মাণ করেন।",
    reference: "সহিহ বুখারি • ৪৫০",
    source: "সহিহ বুখারি",
  },
  {
    text: "সদকা সম্পদ কমায় না।",
    reference: "সহিহ মুসলিম • ২৫৮৮",
    source: "সহিহ মুসলিম",
  },
  {
    text: "তোমরা একে অপরকে সালাম দাও; এতে তোমাদের মধ্যে ভালোবাসা সৃষ্টি হবে।",
    reference: "সহিহ মুসলিম • ৫৪",
    source: "সহিহ মুসলিম",
  },
  {
    text: "যে ব্যক্তি কোনো ভালো কাজের পথ দেখায়, সে ওই কাজ সম্পাদনকারীর সমান সওয়াব পায়।",
    reference: "সহিহ মুসলিম • ১৮৯৩",
    source: "সহিহ মুসলিম",
  },
  {
    text: "আল্লাহর কাছে শক্তিশালী মুমিন দুর্বল মুমিনের চেয়ে উত্তম ও অধিক প্রিয়।",
    reference: "সহিহ মুসলিম • ২৬৬৪",
    source: "সহিহ মুসলিম",
  },
  {
    text: "যে ব্যক্তি মানুষের প্রতি কৃতজ্ঞ নয়, সে আল্লাহর প্রতিও কৃতজ্ঞ নয়।",
    reference: "সহিহ আবু দাউদ • ৪৮১১",
    source: "সহিহ আবু দাউদ",
  },
  {
    text: "তোমরা উপহার আদান-প্রদান করো, এতে তোমাদের মধ্যে ভালোবাসা বৃদ্ধি পাবে।",
    reference: "আল-আদাবুল মুফরাদ • ৫৯৪",
    source: "আল-আদাবুল মুফরাদ",
  },
  {
    text: "যে ব্যক্তি কোনো মুসলিমের দোষ গোপন রাখে, আল্লাহ দুনিয়া ও আখিরাতে তার দোষ গোপন রাখবেন।",
    reference: "সহিহ মুসলিম • ২৬৯৯",
    source: "সহিহ মুসলিম",
  },
  {
    text: "তোমাদের মধ্যে উত্তম সে, যে তার পরিবারের কাছে উত্তম।",
    reference: "জামে আত-তিরমিজি • ৩৮৯৫",
    source: "জামে আত-তিরমিজি",
  },
];
const prayerKeys = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export default function DailyReminder({ users = [], prayers = [] }) {
  // কোন হাদিসটি দেখানো হবে
  const [hadithIndex, setHadithIndex] = useState(0);

  // প্রতি ৫ মিনিটে হাদিস পরিবর্তন
  useEffect(() => {
    const interval = setInterval(() => {
      setHadithIndex((previousIndex) => {
        return (previousIndex + 1) % hadithList.length;
      });
    }, 2 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  const currentHadith = hadithList[hadithIndex];

  // Community prayer calculation
  const {
    totalPrayersToday,
    maxPossible,
    communityPercent,
    completedPrayers,
  } = useMemo(() => {
    const total = prayers.reduce((sum, prayer) => {
      return (
        sum +
        prayerKeys.filter((key) => prayer?.[key] === true).length
      );
    }, 0);

    const maximum = users.length * 5;

    return {
      totalPrayersToday: total,
      maxPossible: maximum,
      communityPercent:
        maximum > 0
          ? Math.min(100, Math.round((total / maximum) * 100))
          : 0,
      completedPrayers: total,
    };
  }, [users, prayers]);

  return (
    <section className="relative mb-8 grid grid-cols-1 gap-5 lg:grid-cols-3">

      {/* Islamic Hadith Card */}
      <div className="group relative isolate overflow-hidden rounded-[2rem] border border-emerald-900/[0.08] bg-gradient-to-br from-white via-white to-amber-50/70 p-6 shadow-[0_15px_45px_-18px_rgba(6,78,59,0.16)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_22px_50px_-18px_rgba(6,78,59,0.22)] sm:p-8 lg:col-span-2">

        {/* Decorative Background */}
        <div className="pointer-events-none absolute -right-16 -top-20 -z-10 h-64 w-64 rounded-full border-[30px] border-amber-100/40 transition-transform duration-700 group-hover:scale-110" />

        <div className="pointer-events-none absolute -bottom-16 -left-10 -z-10 h-48 w-48 rounded-full bg-emerald-100/40 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-start">

          {/* Icon */}
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-300/60 bg-gradient-to-br from-amber-100 to-amber-200/60 text-emerald-900 shadow-lg shadow-amber-900/10 transition-transform duration-500 group-hover:rotate-3 group-hover:scale-105">
            <MoonStar size={29} strokeWidth={1.7} />

            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-emerald-700 text-amber-300">
              <Sparkles size={10} />
            </span>
          </div>

          {/* Hadith Content */}
          <div className="min-w-0 flex-1">

            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-100/80 px-3 py-1 text-[10px] font-black uppercase tracking-[1.5px] text-amber-900">
                <Star size={11} fill="currentColor" />
                আজকের হাদিস
              </span>

              <span className="text-[11px] font-bold text-emerald-700">
                {currentHadith.source}
              </span>
            </div>

            {/* Hadith Text */}
            <div
              key={hadithIndex}
              className="animate-in fade-in duration-700"
            >
              <h2 className="mb-3 text-xl font-black tracking-tight text-emerald-950 sm:text-2xl">
                রাসূলুল্লাহ ﷺ-এর বাণী
              </h2>

              <p className="text-sm font-semibold leading-8 text-slate-700 sm:text-base">
                “{currentHadith.text}”
              </p>
            </div>

            {/* Reference */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-900/10 pt-4">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                <BookOpen size={15} />
                {currentHadith.source}
              </div>

              <span className="rounded-lg bg-emerald-900/[0.06] px-3 py-1.5 text-[10px] font-bold tracking-wide text-emerald-800">
                {currentHadith.reference}
              </span>
            </div>

            {/* Hadith Position */}
            <div className="mt-4 flex items-center gap-1.5">
              {hadithList.map((hadith, index) => (
                <span
                  key={index}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    index === hadithIndex
                      ? "w-7 bg-emerald-700"
                      : "w-1.5 bg-emerald-200"
                  }`}
                />
              ))}

              <span className="ml-auto text-[10px] font-semibold text-emerald-700">
                {hadithIndex + 1} / {hadithList.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Community Worship Meter */}
      <div className="group relative isolate flex flex-col justify-between overflow-hidden rounded-[2rem] border border-emerald-700/30 bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#022C22] p-6 text-white shadow-[0_18px_45px_-15px_rgba(2,44,34,0.45)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_25px_55px_-15px_rgba(2,44,34,0.55)] sm:p-7">

        {/* Background Decoration */}
        <div className="pointer-events-none absolute -right-14 -top-16 -z-10 h-48 w-48 rounded-full border-[25px] border-white/[0.04] transition-transform duration-700 group-hover:scale-110" />

        <div className="pointer-events-none absolute -bottom-20 -left-10 -z-10 h-48 w-48 rounded-full bg-emerald-400/10 blur-3xl" />

        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-amber-300">
              <TrendingUp size={18} />
            </div>

            <div>
              <p className="text-[11px] font-black uppercase tracking-[1.5px] text-emerald-200">
                Community Score
              </p>

              <p className="text-[10px] font-medium text-emerald-100/60">
                সম্মিলিত সালাত স্কোর
              </p>
            </div>
          </div>

          <div className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1.5 text-sm font-black tabular-nums text-amber-300">
            {communityPercent}%
          </div>
        </div>

        {/* Statistics */}
        <div className="my-6">
          <div className="mb-2 flex items-end gap-2">
            <span className="text-5xl font-black tracking-tighter text-white tabular-nums">
              {totalPrayersToday}
            </span>

            <span className="mb-1.5 text-sm font-semibold text-emerald-200/70">
              / {maxPossible} ওয়াক্ত
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-emerald-100/70">
            <Users size={14} />
            <span>{users.length} জন সদস্য</span>

            <span className="h-1 w-1 rounded-full bg-emerald-300/50" />

            <span>৫ ওয়াক্ত সালাত</span>
          </div>
        </div>

        {/* Progress */}
        <div>
          <div className="mb-2 flex items-center justify-between text-[10px] font-bold">
            <span className="text-emerald-200/80">
              আজকের অগ্রগতি
            </span>

            <span className="text-amber-300">
              {communityPercent}%
            </span>
          </div>

          <div
            className="h-3 w-full overflow-hidden rounded-full border border-white/10 bg-black/25 p-[2px]"
            role="progressbar"
            aria-label="Community prayer completion"
            aria-valuenow={communityPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-300 via-amber-300 to-yellow-200 shadow-[0_0_12px_rgba(252,211,77,0.35)] transition-all duration-1000 ease-out"
              style={{ width: `${communityPercent}%` }}
            />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-100/70">
              <CheckCircle2 size={14} className="text-amber-300" />
              <span>সম্পন্ন {completedPrayers} ওয়াক্ত</span>
            </div>

            <Sparkles
              size={17}
              className="text-amber-300 transition-transform duration-500 group-hover:rotate-12"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
