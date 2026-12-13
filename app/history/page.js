
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  History as HistoryIcon,
  CalendarDays,
  CheckCircle2,
  XCircle,
  Loader2,
  Search,
  BookOpen,
  Users,
  Landmark,
  ScrollText,
  ChevronRight,
  X,
  Clock3,
  Sparkles,
  BookMarked,
  ArrowLeft,
} from "lucide-react";

const prayerNames = [
  { key: "fajr", label: "ফজর" },
  { key: "dhuhr", label: "যোহর" },
  { key: "asr", label: "আসর" },
  { key: "maghrib", label: "মাগরিব" },
  { key: "isha", label: "ইশা" },
];

// নবীদের জীবনী: সংক্ষিপ্ত পরিচিতি ও কুরআনের সূত্র
const prophetStories = [
  {
    name: "আদম (আ.)",
    subtitle: "মানবজাতির আদি পিতা",
    category: "নবীদের জীবনী",
    reference: "সূরা আল-বাকারা ২:৩০–৩৯; সূরা আল-আ'রাফ ৭:১১–২৭",
    description:
      "আদম (আ.) মানবজাতির প্রথম মানুষ ও প্রথম নবী। আল্লাহ তাঁকে সৃষ্টি করেন এবং বিভিন্ন জিনিসের নাম শিক্ষা দেন। ফেরেশতাদের তাঁকে সিজদা করার নির্দেশ দেওয়া হলে ইবলিস অহংকার করে অস্বীকার করে। আদম (আ.) ও তাঁর স্ত্রী জান্নাতে বসবাস করেন। পরে তাঁরা একটি বিষয়ে আল্লাহর নিষেধ অমান্য করেন এবং নিজেদের ভুল বুঝতে পেরে তাওবা করেন। আল্লাহ তাঁদের তাওবা কবুল করেন। তাঁর জীবন থেকে জ্ঞান, আনুগত্য ও তাওবার শিক্ষা পাওয়া যায়।",
    lesson: "জ্ঞান অর্জন, অহংকার থেকে দূরে থাকা এবং ভুল হলে আন্তরিকভাবে আল্লাহর কাছে ক্ষমা চাওয়া।",
    icon: "🌱",
  },
  {
    name: "ইদরিস (আ.)",
    subtitle: "সত্যবাদী ও ধৈর্যশীল নবী",
    category: "নবীদের জীবনী",
    reference: "সূরা মারইয়াম ১৯:৫৬–৫৭; সূরা আল-আম্বিয়া ২১:৮৫",
    description:
      "ইদরিস (আ.) ছিলেন আল্লাহর একজন সত্যবাদী নবী। কুরআনে তাঁকে সত্যবাদী ও নবী হিসেবে উল্লেখ করা হয়েছে। আল্লাহ তাঁকে উচ্চ মর্যাদায় উন্নীত করেছেন। তাঁর জীবনের বিস্তারিত ঘটনা কুরআনে খুব বেশি বর্ণিত হয়নি। তাই তাঁর সম্পর্কে প্রচলিত সব কাহিনিকে নিশ্চিত ইতিহাস হিসেবে গ্রহণ করা উচিত নয়। তাঁর পরিচয় থেকে সত্যবাদিতা, ধৈর্য এবং আল্লাহর প্রতি আনুগত্যের গুরুত্ব বোঝা যায়।",
    lesson: "সত্য কথা বলা, ধৈর্য ধারণ করা এবং আল্লাহর কাছে মর্যাদা লাভের চেষ্টা করা।",
    icon: "📖",
  },
  {
    name: "নূহ (আ.)",
    subtitle: "ধৈর্য ও অবিচলতার আদর্শ",
    category: "নবীদের জীবনী",
    reference: "সূরা নূহ ৭১; সূরা হূদ ১১:২৫–৪৯",
    description:
      "নূহ (আ.) তাঁর জাতিকে এক আল্লাহর ইবাদতের দিকে আহ্বান করেছিলেন। তিনি দীর্ঘ সময় ধরে মানুষকে সতর্ক করেন এবং আল্লাহর পথে ডাকেন। কিন্তু তাঁর জাতির অনেক মানুষ তাঁর আহ্বান প্রত্যাখ্যান করে। আল্লাহ তাঁকে নৌকা নির্মাণের নির্দেশ দেন। পরে মহাপ্লাবনের ঘটনা ঘটে এবং আল্লাহর নির্দেশে নৌকায় থাকা মুমিনরা রক্ষা পান। তাঁর জীবনের ঘটনা ধৈর্য, দাওয়াত ও আল্লাহর ওপর ভরসার গুরুত্বপূর্ণ শিক্ষা দেয়।",
    lesson: "মানুষের প্রত্যাখ্যানেও সত্যের পথে ধৈর্য ধরে থাকা এবং আল্লাহর নির্দেশ মেনে চলা।",
    icon: "🌊",
  },
  {
    name: "হূদ (আ.)",
    subtitle: "আদ জাতির প্রতি প্রেরিত নবী",
    category: "নবীদের জীবনী",
    reference: "সূরা হূদ ১১:৫০–৬০; সূরা আল-আ'রাফ ৭:৬৫–৭২",
    description:
      "হূদ (আ.) আদ জাতির কাছে প্রেরিত হয়েছিলেন। তাঁর জাতি শক্তি ও সামর্থ্য নিয়ে অহংকার করত এবং আল্লাহর পরিবর্তে অন্য উপাস্যের ইবাদত করত। হূদ (আ.) তাদের এক আল্লাহর ইবাদত করতে এবং অন্যায় থেকে ফিরে আসতে আহ্বান জানান। কিন্তু তাদের অনেকেই তাঁর কথা অস্বীকার করে। কুরআনে আদ জাতির পরিণতি এবং হূদ (আ.) ও তাঁর অনুসারীদের মুক্তির কথা বর্ণিত হয়েছে।",
    lesson: "শক্তি, সম্পদ ও ক্ষমতা নিয়ে অহংকার না করে আল্লাহর প্রতি কৃতজ্ঞ থাকা।",
    icon: "🏜️",
  },
  {
    name: "সালিহ (আ.)",
    subtitle: "সামূদ জাতির নবী",
    category: "নবীদের জীবনী",
    reference: "সূরা হূদ ১১:৬১–৬৮; সূরা আশ-শামস ৯১:১১–১৫",
    description:
      "সালিহ (আ.) সামূদ জাতির কাছে নবী হিসেবে প্রেরিত হন। তিনি তাঁর জাতিকে এক আল্লাহর ইবাদত করতে বলেন। আল্লাহ তাঁদের জন্য উটনীকে একটি নিদর্শন হিসেবে পাঠান এবং সেটির বিষয়ে নির্দিষ্ট নির্দেশ দেন। কিন্তু জাতির কিছু মানুষ অবাধ্যতা করে এবং আল্লাহর নিদর্শন অস্বীকার করে। কুরআনে তাদের অবাধ্যতার পরিণতি বর্ণিত হয়েছে।",
    lesson: "আল্লাহর নিদর্শনকে সম্মান করা এবং তাঁর নির্দেশ অমান্য না করা।",
    icon: "🐪",
  },
  {
    name: "ইব্রাহিম (আ.)",
    subtitle: "তাওহিদ ও আত্মসমর্পণের আদর্শ",
    category: "নবীদের জীবনী",
    reference: "সূরা আল-আম্বিয়া ২১:৫১–৭৩; সূরা আল-বাকারা ২:১২৪–১৩২",
    description:
      "ইব্রাহিম (আ.) এক আল্লাহর ইবাদতের জন্য মানুষকে আহ্বান করেন। তিনি তাঁর জাতির মূর্তিপূজার বিরোধিতা করেন এবং যুক্তি দিয়ে তাদের ভুল বোঝানোর চেষ্টা করেন। আল্লাহ তাঁকে বিভিন্ন পরীক্ষার মাধ্যমে যাচাই করেন এবং তিনি প্রতিটি পরীক্ষায় আনুগত্যের পরিচয় দেন। ইব্রাহিম (আ.) ও ইসমাইল (আ.) কাবাঘর নির্মাণের কাজ করেন। তাঁর জীবন তাওহিদ, ত্যাগ ও আল্লাহর প্রতি সম্পূর্ণ আত্মসমর্পণের আদর্শ।",
    lesson: "আল্লাহর ওপর দৃঢ় বিশ্বাস রাখা এবং তাঁর নির্দেশ পালনে আন্তরিক হওয়া।",
    icon: "🕋",
  },
  {
    name: "লূত (আ.)",
    subtitle: "নিজ জাতিকে সংশোধনের আহ্বানকারী",
    category: "নবীদের জীবনী",
    reference: "সূরা হূদ ১১:৭৭–৮৩; সূরা আল-আ'রাফ ৭:৮০–৮৪",
    description:
      "লূত (আ.) তাঁর জাতির কাছে আল্লাহর নবী হিসেবে প্রেরিত হন। তাঁর জাতির মধ্যে গুরুতর নৈতিক অবক্ষয় ছড়িয়ে পড়েছিল। তিনি তাদের অন্যায় কাজ ছেড়ে আল্লাহকে ভয় করতে এবং সঠিক পথে ফিরে আসতে বলেন। কিন্তু তারা তাঁর উপদেশ গ্রহণ করেনি। কুরআনে লূত (আ.) ও তাঁর পরিবারের মুক্তি এবং অবাধ্য জাতির পরিণতির কথা বর্ণিত হয়েছে।",
    lesson: "নৈতিকতা বজায় রাখা, অন্যায় থেকে বিরত থাকা এবং আল্লাহর নির্দেশ অনুসরণ করা।",
    icon: "🌿",
  },
  {
    name: "ইসমাইল (আ.)",
    subtitle: "আল্লাহর প্রতি আনুগত্যের দৃষ্টান্ত",
    category: "নবীদের জীবনী",
    reference: "সূরা আস-সাফফাত ৩৭:১০০–১১১; সূরা মারইয়াম ১৯:৫৪–৫৫",
    description:
      "ইসমাইল (আ.) ছিলেন ইব্রাহিম (আ.)-এর পুত্র এবং আল্লাহর একজন নবী। কুরআনে তাঁকে প্রতিশ্রুতি রক্ষাকারী ও রাসুল-নবী হিসেবে উল্লেখ করা হয়েছে। পিতার সঙ্গে তাঁর আনুগত্য ও আল্লাহর নির্দেশের প্রতি আত্মসমর্পণের ঘটনা বিশেষভাবে স্মরণীয়। ইব্রাহিম (আ.)-এর সঙ্গে তিনি কাবাঘর নির্মাণের কাজেও অংশ নেন। তাঁর জীবন ধৈর্য, আনুগত্য ও দায়িত্ব পালনের শিক্ষা দেয়।",
    lesson: "প্রতিশ্রুতি রক্ষা করা, পরিবারের প্রতি দায়িত্ব পালন এবং আল্লাহর নির্দেশ মানা।",
    icon: "🤍",
  },
  {
    name: "ইসহাক (আ.)",
    subtitle: "ইব্রাহিম (আ.)-এর পুত্র ও নবী",
    category: "নবীদের জীবনী",
    reference: "সূরা হূদ ১১:৭১–৭৩; সূরা আস-সাফফাত ৩৭:১১২–১১৩",
    description:
      "ইসহাক (আ.) ছিলেন ইব্রাহিম (আ.) ও সারাহর পুত্র। ফেরেশতারা ইব্রাহিম (আ.)-কে ইসহাক (আ.)-এর সুসংবাদ দিয়েছিলেন। আল্লাহ তাঁকে নবুওয়াত ও বরকত দান করেন। কুরআনে তাঁকে একজন সৎ ও নির্বাচিত নবী হিসেবে উল্লেখ করা হয়েছে। তাঁর বংশধরদের মধ্যেও নবী প্রেরিত হয়েছেন। তাঁর জীবন আল্লাহর রহমত ও প্রতিশ্রুতির প্রতি বিশ্বাসের শিক্ষা দেয়।",
    lesson: "আল্লাহর রহমতের আশা রাখা এবং তাঁর প্রতি কৃতজ্ঞ থাকা।",
    icon: "🌟",
  },
  {
    name: "ইয়াকুব (আ.)",
    subtitle: "সুন্দর ধৈর্যের অনন্য উদাহরণ",
    category: "নবীদের জীবনী",
    reference: "সূরা ইউসুফ ১২:৬–১৮; ১২:৮৩–৮৭",
    description:
      "ইয়াকুব (আ.) ছিলেন ইসহাক (আ.)-এর পুত্র এবং ইউসুফ (আ.)-এর পিতা। তিনি আল্লাহর একজন নবী ছিলেন। ইউসুফ (আ.) থেকে বিচ্ছিন্ন হওয়ার পর তিনি গভীর দুঃখের মধ্যেও আল্লাহর ওপর আশা ও ভরসা বজায় রাখেন। তিনি তাঁর সন্তানদের আল্লাহর রহমত থেকে নিরাশ না হতে বলেন। পরবর্তীতে পরিবারের পুনর্মিলনের ঘটনা কুরআনে বর্ণিত হয়েছে।",
    lesson: "বিপদে ধৈর্য ধরা এবং আল্লাহর রহমত থেকে কখনো নিরাশ না হওয়া।",
    icon: "💚",
  },
  {
    name: "ইউসুফ (আ.)",
    subtitle: "ধৈর্য, পবিত্রতা ও ক্ষমার আদর্শ",
    category: "নবীদের জীবনী",
    reference: "সম্পূর্ণ সূরা ইউসুফ ১২",
    description:
      "ইউসুফ (আ.)-এর জীবনী কুরআনের সূরা ইউসুফে ধারাবাহিকভাবে বর্ণিত হয়েছে। শৈশবে তিনি একটি স্বপ্ন দেখেন এবং পিতা ইয়াকুব (আ.) তাঁকে সতর্ক করেন। পরে নানা পরীক্ষার মধ্য দিয়ে তাঁকে যেতে হয়। কঠিন পরিস্থিতিতেও তিনি সততা ও পবিত্রতা বজায় রাখেন। আল্লাহ তাঁকে সম্মানিত অবস্থানে পৌঁছে দেন। পরবর্তীতে তিনি নিজের ভাইদের ক্ষমা করেন। তাঁর জীবন ধৈর্য, ক্ষমা ও উত্তম চরিত্রের শিক্ষা দেয়।",
    lesson: "বিপদে ধৈর্য রাখা, পবিত্রতা বজায় রাখা এবং ক্ষমাশীল হওয়া।",
    icon: "⭐",
  },
  {
    name: "আইয়ুব (আ.)",
    subtitle: "কঠিন পরীক্ষায় ধৈর্যের প্রতীক",
    category: "নবীদের জীবনী",
    reference: "সূরা আল-আম্বিয়া ২১:৮৩–৮৪; সূরা সোয়াদ ৩৮:৪১–৪৪",
    description:
      "আইয়ুব (আ.) ছিলেন আল্লাহর একজন নবী। তিনি কঠিন পরীক্ষার সম্মুখীন হয়েছিলেন। এসব পরীক্ষার মধ্যেও তিনি আল্লাহর প্রতি বিশ্বাস ও ধৈর্য বজায় রাখেন। তিনি আল্লাহর কাছে সাহায্য প্রার্থনা করেন। আল্লাহ তাঁর দোয়া কবুল করেন এবং তাঁকে কষ্ট থেকে মুক্তি দেন। কুরআনে তাঁকে ধৈর্যশীল ও উত্তম বান্দা হিসেবে উল্লেখ করা হয়েছে।",
    lesson: "কষ্টের সময় অভিযোগে ভেঙে না পড়ে আল্লাহর কাছে দোয়া করা এবং ধৈর্য ধারণ করা।",
    icon: "🌿",
  },
  {
    name: "শুয়াইব (আ.)",
    subtitle: "ন্যায়বিচার ও সততার আহ্বানকারী",
    category: "নবীদের জীবনী",
    reference: "সূরা হূদ ১১:৮৪–৯৫; সূরা আল-আ'রাফ ৭:৮৫–৯৩",
    description:
      "শুয়াইব (আ.) মাদইয়ানবাসীর কাছে প্রেরিত নবী ছিলেন। তাঁর জাতির মধ্যে ব্যবসায় প্রতারণা, ওজনে কম দেওয়া এবং মানুষের অধিকার নষ্ট করার প্রবণতা ছিল। তিনি তাদের এক আল্লাহর ইবাদত করতে এবং লেনদেনে ন্যায়বিচার বজায় রাখতে বলেন। কিন্তু তাদের অনেকেই তাঁর উপদেশ প্রত্যাখ্যান করে। কুরআনে তাদের পরিণতির কথা বর্ণিত হয়েছে।",
    lesson: "ব্যবসা-বাণিজ্যে সততা, মানুষের অধিকার রক্ষা এবং ন্যায়বিচার করা।",
    icon: "⚖️",
  },
  {
    name: "মূসা (আ.)",
    subtitle: "সত্য ও ন্যায়ের পক্ষে দৃঢ় নবী",
    category: "নবীদের জীবনী",
    reference: "সূরা আল-কাসাস ২৮:৩–৪৩; সূরা ত্বা-হা ২০:৯–৯৮",
    description:
      "মূসা (আ.) ছিলেন আল্লাহর অন্যতম মহান রাসুল। তাঁর জন্মের সময় ফেরাউনের শাসনে বনি ইসরাইল কঠিন অবস্থায় ছিল। আল্লাহর পরিকল্পনায় তিনি ফেরাউনের প্রাসাদে বড় হন। পরে আল্লাহ তাঁকে নবুওয়াত দান করেন এবং ফেরাউনের কাছে সত্যের আহ্বান জানাতে নির্দেশ দেন। তিনি বনি ইসরাইলকে পথ দেখান। কুরআনে তাঁর জীবনের বহু ঘটনা ও শিক্ষা বর্ণিত হয়েছে।",
    lesson: "অন্যায়ের সামনে সত্য বলা, আল্লাহর সাহায্য চাওয়া এবং দায়িত্ব পালন করা।",
    icon: "📖",
  },
  {
    name: "হারুন (আ.)",
    subtitle: "মূসা (আ.)-এর সহযোগী নবী",
    category: "নবীদের জীবনী",
    reference: "সূরা ত্বা-হা ২০:২৯–৩৬; সূরা আল-আ'রাফ ৭:১৪২–১৫০",
    description:
      "হারুন (আ.) ছিলেন মূসা (আ.)-এর ভাই এবং আল্লাহর নবী। মূসা (আ.) আল্লাহর কাছে প্রার্থনা করেছিলেন যেন হারুন (আ.) তাঁর কাজে সহযোগী হন। আল্লাহ তাঁর প্রার্থনা কবুল করেন। মূসা (আ.)-এর অনুপস্থিতিতে হারুন (আ.) বনি ইসরাইলের দায়িত্ব পালন করেন এবং তাদের ভুল থেকে ফিরিয়ে আনার চেষ্টা করেন। তাঁর জীবন সহযোগিতা ও দায়িত্বশীলতার শিক্ষা দেয়।",
    lesson: "ভালো কাজে সহযোগিতা করা, ধৈর্য ধরা এবং দায়িত্বশীল হওয়া।",
    icon: "🤝",
  },
  {
    name: "যুল-কিফল (আ.)",
    subtitle: "ধৈর্যশীল ও সৎ বান্দা",
    category: "নবীদের জীবনী",
    reference: "সূরা আল-আম্বিয়া ২১:৮৫–৮৬; সূরা সোয়াদ ৩৮:৪৮",
    description:
      "যুল-কিফল (আ.)-এর নাম কুরআনে ধৈর্যশীল ও সৎ ব্যক্তিদের সঙ্গে উল্লেখ করা হয়েছে। আল্লাহ তাঁকে তাঁর রহমতের অন্তর্ভুক্ত করেছেন। তাঁর জীবনের বিস্তারিত ঘটনা কুরআনে উল্লেখ নেই। তাই তাঁর পরিচয় ও জীবনের বিষয়ে অতিরিক্ত প্রচলিত কাহিনি যাচাই ছাড়া নিশ্চিতভাবে বলা উচিত নয়। কুরআনে তাঁর উল্লেখ থেকে ধৈর্য, সৎকর্ম ও আল্লাহর অনুগ্রহের শিক্ষা পাওয়া যায়।",
    lesson: "ধৈর্যশীল হওয়া, সৎকাজ করা এবং আল্লাহর রহমত কামনা করা।",
    icon: "🌼",
  },
  {
    name: "দাউদ (আ.)",
    subtitle: "নবী ও ন্যায়পরায়ণ শাসক",
    category: "নবীদের জীবনী",
    reference: "সূরা সোয়াদ ৩৮:১৭–২৬; সূরা আল-বাকারা ২:২৫১",
    description:
      "দাউদ (আ.) ছিলেন আল্লাহর নবী এবং একজন ন্যায়পরায়ণ শাসক। কুরআনে তাঁর জ্ঞান, প্রজ্ঞা ও ন্যায়বিচারের কথা উল্লেখ করা হয়েছে। আল্লাহ তাঁকে যাবুর দান করেন। তিনি আল্লাহর প্রশংসা ও ইবাদতে বিশেষভাবে মনোযোগী ছিলেন। কুরআনে তাঁর বিচারসংক্রান্ত একটি ঘটনার মাধ্যমে ন্যায়বিচার ও দায়িত্বশীলতার গুরুত্ব তুলে ধরা হয়েছে।",
    lesson: "ন্যায়বিচার করা, আল্লাহর ইবাদত করা এবং ক্ষমতার অপব্যবহার না করা।",
    icon: "👑",
  },
  {
    name: "সুলাইমান (আ.)",
    subtitle: "জ্ঞান ও প্রজ্ঞার অধিকারী নবী",
    category: "নবীদের জীবনী",
    reference: "সূরা আন-নামল ২৭:১৫–৪৪; সূরা সাবা ৩৪:১২–১৪",
    description:
      "সুলাইমান (আ.) ছিলেন দাউদ (আ.)-এর পুত্র এবং আল্লাহর নবী। আল্লাহ তাঁকে বিশেষ জ্ঞান, প্রজ্ঞা ও রাজত্ব দান করেন। কুরআনে পাখিদের ভাষা বোঝা, পিঁপড়ার কথা শোনা এবং সাবার রানি বিলকিসের সঙ্গে তাঁর ঘটনার বিবরণ রয়েছে। এত ক্ষমতা থাকা সত্ত্বেও তিনি আল্লাহর প্রতি কৃতজ্ঞ ছিলেন। তাঁর জীবন কৃতজ্ঞতা ও ন্যায়পরায়ণতার শিক্ষা দেয়।",
    lesson: "ক্ষমতা ও সম্পদ পেলে অহংকার না করে আল্লাহর প্রতি কৃতজ্ঞ থাকা।",
    icon: "🕊️",
  },
  {
    name: "ইলিয়াস (আ.)",
    subtitle: "নিজ জাতিকে তাওহিদের আহ্বানকারী",
    category: "নবীদের জীবনী",
    reference: "সূরা আস-সাফফাত ৩৭:১২৩–১৩২; সূরা আল-আনআম ৬:৮৫",
    description:
      "ইলিয়াস (আ.) ছিলেন আল্লাহর একজন নবী। তিনি তাঁর জাতিকে এক আল্লাহর ইবাদত করতে এবং মিথ্যা উপাস্য থেকে দূরে থাকতে আহ্বান করেন। কুরআনে তাঁর দাওয়াত ও জাতির প্রতিক্রিয়ার সংক্ষিপ্ত বিবরণ রয়েছে। আল্লাহ তাঁকে সৎকর্মশীল ও সম্মানিত নবীদের অন্তর্ভুক্ত করেছেন। তাঁর জীবন থেকে তাওহিদের প্রতি অবিচল থাকার শিক্ষা পাওয়া যায়।",
    lesson: "শুধু আল্লাহর ইবাদত করা এবং সত্যের আহ্বান জানানো।",
    icon: "🌿",
  },
  {
    name: "আল-ইয়াসা (আ.)",
    subtitle: "আল্লাহর নির্বাচিত নবী",
    category: "নবীদের জীবনী",
    reference: "সূরা আল-আনআম ৬:৮৬; সূরা সোয়াদ ৩৮:৪৮",
    description:
      "আল-ইয়াসা (আ.) কুরআনে আল্লাহর নির্বাচিত ও সৎ ব্যক্তিদের মধ্যে উল্লেখিত হয়েছেন। আল্লাহ তাঁকে অন্য নবীদের সঙ্গে বিশেষ মর্যাদা দিয়েছেন। তাঁর জীবনের বিস্তারিত ঘটনা কুরআনে বর্ণিত হয়নি। তাই তাঁর সম্পর্কে নির্দিষ্ট সময়কাল বা অতিরিক্ত ঘটনা নিশ্চিতভাবে বলা যায় না। তাঁর উল্লেখ আমাদের আল্লাহর নির্বাচিত বান্দাদের সম্মান করতে এবং সৎকর্মের পথে চলতে উৎসাহিত করে।",
    lesson: "সৎকর্ম করা, আল্লাহর আনুগত্য করা এবং বিনয়ী থাকা।",
    icon: "📚",
  },
  {
    name: "ইউনুস (আ.)",
    subtitle: "তাওবা ও আল্লাহর রহমতের শিক্ষা",
    category: "নবীদের জীবনী",
    reference: "সূরা আল-আম্বিয়া ২১:৮৭–৮৮; সূরা আস-সাফফাত ৩৭:১৩৯–১৪৮",
    description:
      "ইউনুস (আ.) তাঁর জাতির কাছে আল্লাহর নবী হিসেবে প্রেরিত হয়েছিলেন। তিনি একসময় নিজ জাতি থেকে চলে যান এবং পরে কঠিন পরীক্ষার সম্মুখীন হন। মাছের পেটে অবস্থানকালে তিনি আল্লাহর কাছে দোয়া করেন এবং নিজের ভুল স্বীকার করেন। আল্লাহ তাঁর দোয়া কবুল করেন ও তাঁকে উদ্ধার করেন। পরে তাঁর জাতি ঈমান আনে। তাঁর জীবন তাওবা ও আল্লাহর রহমতের শিক্ষা দেয়।",
    lesson: "ভুল হলে দ্রুত তাওবা করা এবং বিপদে আল্লাহর কাছে দোয়া করা।",
    icon: "🐋",
  },
  {
    name: "যাকারিয়া (আ.)",
    subtitle: "দোয়া ও আল্লাহর প্রতি আশার আদর্শ",
    category: "নবীদের জীবনী",
    reference: "সূরা মারইয়াম ১৯:২–১৫; সূরা আলে ইমরান ৩:৩৭–৪১",
    description:
      "যাকারিয়া (আ.) ছিলেন আল্লাহর একজন নবী। তিনি আল্লাহর কাছে একজন সৎ উত্তরসূরির জন্য দোয়া করেছিলেন। বয়স বেশি হওয়ার পরও তিনি আল্লাহর রহমত থেকে নিরাশ হননি। আল্লাহ তাঁকে ইয়াহইয়া (আ.)-এর সুসংবাদ দেন। কুরআনে তাঁর দোয়া, আল্লাহর অনুগ্রহ এবং ইয়াহইয়া (আ.)-এর জন্মের সুসংবাদ বর্ণিত হয়েছে।",
    lesson: "আল্লাহর কাছে দোয়া করা এবং কখনো তাঁর রহমত থেকে নিরাশ না হওয়া।",
    icon: "🤲",
  },
  {
    name: "ইয়াহইয়া (আ.)",
    subtitle: "পবিত্রতা ও প্রজ্ঞার অধিকারী নবী",
    category: "নবীদের জীবনী",
    reference: "সূরা মারইয়াম ১৯:৭–১৫; সূরা আলে ইমরান ৩:৩৯",
    description:
      "ইয়াহইয়া (আ.) ছিলেন যাকারিয়া (আ.)-এর পুত্র। আল্লাহ তাঁর জন্মের সুসংবাদ দিয়েছিলেন এমন সময়ে, যখন তাঁর পিতা-মাতা বৃদ্ধ ছিলেন। কুরআনে তাঁকে শৈশব থেকেই প্রজ্ঞা, পবিত্রতা, কোমলতা ও তাকওয়ার অধিকারী হিসেবে উল্লেখ করা হয়েছে। তিনি আল্লাহর নির্দেশ অনুসরণকারী একজন নবী ছিলেন। তাঁর জীবন পবিত্রতা, বিনয় ও আল্লাহভীতির শিক্ষা দেয়।",
    lesson: "শৈশব থেকেই ভালো চরিত্র গঠন করা, পবিত্র থাকা এবং আল্লাহকে ভয় করা।",
    icon: "🌸",
  },
  {
    name: "ঈসা (আ.)",
    subtitle: "মরিয়ম (আ.)-এর পুত্র ও আল্লাহর রাসুল",
    category: "নবীদের জীবনী",
    reference: "সূরা মারইয়াম ১৯:১৬–৩৬; সূরা আলে ইমরান ৩:৪৫–৫১",
    description:
      "ঈসা (আ.) ছিলেন মরিয়ম (আ.)-এর পুত্র এবং আল্লাহর সম্মানিত রাসুল। আল্লাহর ইচ্ছায় তাঁর জন্ম হয়েছিল পিতা ছাড়াই। তিনি মানুষকে এক আল্লাহর ইবাদতের আহ্বান জানান। আল্লাহর অনুমতিতে তিনি বিভিন্ন নিদর্শন দেখান। ইসলামের বিশ্বাস অনুযায়ী, ঈসা (আ.) আল্লাহর বান্দা ও রাসুল; তিনি আল্লাহ নন। কুরআনে তাঁর জন্ম, দাওয়াত এবং আল্লাহর পক্ষ থেকে সাহায্যের কথা বর্ণিত হয়েছে।",
    lesson: "আল্লাহর একত্বে বিশ্বাস রাখা, বিনয়ী হওয়া এবং সত্যের অনুসরণ করা।",
    icon: "🌿",
  },
  {
    name: "মুহাম্মদ ﷺ",
    subtitle: "সর্বশেষ নবী ও রাসুল",
    category: "নবীদের জীবনী",
    reference: "সূরা আল-আলাক ৯৬:১–৫; সূরা আল-আহযাব ৩৩:৪০; সূরা আল-আম্বিয়া ২১:১০৭",
    description:
      "মুহাম্মদ ﷺ আল্লাহর সর্বশেষ নবী ও রাসুল। তিনি মক্কায় জন্মগ্রহণ করেন এবং চল্লিশ বছর বয়সে প্রথম ওহি লাভ করেন। তিনি মানুষকে এক আল্লাহর ইবাদত, ন্যায়বিচার, দয়া ও উত্তম চরিত্রের শিক্ষা দেন। মক্কায় দীর্ঘ সময় দাওয়াত দেওয়ার পর তিনি মদিনায় হিজরত করেন। সেখানে মুসলিম সমাজ গঠিত হয়। তাঁর জীবন কুরআন ও সুন্নাহর মাধ্যমে মুসলমানদের জন্য আদর্শ।",
    lesson: "কুরআন ও সুন্নাহ অনুসরণ, সত্যবাদিতা, দয়া, ন্যায়বিচার ও উত্তম চরিত্র গঠন।",
    icon: "🌙",
  },
];
// সাহাবিদের জীবনী
const companionStories = [
  {
    name: "আবু বকর আস-সিদ্দিক (রা.)",
    subtitle: "প্রথম খলিফা",
    category: "সাহাবিদের জীবনী",
    reference: "খুলাফায়ে রাশেদিনের ইতিহাস",
    description:
      "আবু বকর (রা.) ছিলেন রাসুলুল্লাহ ﷺ-এর ঘনিষ্ঠ সাহাবি এবং ইসলামের প্রথম খলিফা। তাঁর সততা, বিশ্বস্ততা ও ইসলামের প্রতি নিষ্ঠা মুসলিম ইতিহাসে বিশেষভাবে স্মরণীয়।",
    lesson: "সততা, বিশ্বস্ততা ও কঠিন সময়ে দৃঢ় থাকা।",
    icon: "🤍",
  },
  {
    name: "উমর ইবনুল খাত্তাব (রা.)",
    subtitle: "দ্বিতীয় খলিফা",
    category: "সাহাবিদের জীবনী",
    reference: "খুলাফায়ে রাশেদিনের ইতিহাস",
    description:
      "উমর (রা.) ইসলামের দ্বিতীয় খলিফা ছিলেন। তাঁর শাসনামলে মুসলিম রাষ্ট্রের প্রশাসনিক কাঠামো বিস্তৃত ও সুসংগঠিত হয়। ন্যায়বিচার ও দায়িত্বশীলতার জন্য তিনি পরিচিত।",
    lesson: "ন্যায়বিচার, সাহস এবং দায়িত্বশীল নেতৃত্ব।",
    icon: "⚖️",
  },
  {
    name: "উসমান ইবনে আফফান (রা.)",
    subtitle: "তৃতীয় খলিফা",
    category: "সাহাবিদের জীবনী",
    reference: "খুলাফায়ে রাশেদিনের ইতিহাস",
    description:
      "উসমান (রা.) ছিলেন ইসলামের তৃতীয় খলিফা। তিনি উদারতা, লজ্জাশীলতা ও কুরআনের সংরক্ষণে গুরুত্বপূর্ণ ভূমিকার জন্য মুসলিম ইতিহাসে স্মরণীয়।",
    lesson: "উদারতা, বিনয় ও কুরআনের প্রতি ভালোবাসা।",
    icon: "📚",
  },
  {
    name: "আলী ইবনে আবি তালিব (রা.)",
    subtitle: "চতুর্থ খলিফা",
    category: "সাহাবিদের জীবনী",
    reference: "খুলাফায়ে রাশেদিনের ইতিহাস",
    description:
      "আলী (রা.) ছিলেন রাসুলুল্লাহ ﷺ-এর চাচাতো ভাই ও জামাতা এবং ইসলামের চতুর্থ খলিফা। জ্ঞান, সাহস ও প্রজ্ঞার জন্য তিনি বিশেষভাবে পরিচিত।",
    lesson: "জ্ঞান, প্রজ্ঞা, ন্যায় ও বিনয়।",
    icon: "📖",
  },
  {
    name: "বিলাল ইবনে রাবাহ (রা.)",
    subtitle: "প্রথম দিকের সম্মানিত মুয়াজ্জিন",
    category: "সাহাবিদের জীবনী",
    reference: "সীরাত ও সাহাবিদের জীবনী",
    description:
      "বিলাল (রা.) ইসলামের প্রথম যুগের একজন সম্মানিত সাহাবি। তিনি ইসলামের প্রতি দৃঢ় বিশ্বাসের জন্য পরিচিত এবং মদিনায় রাসুলুল্লাহ ﷺ-এর মুয়াজ্জিন হিসেবে দায়িত্ব পালন করেন।",
    lesson: "ঈমানের দৃঢ়তা, ধৈর্য ও আল্লাহর স্মরণ।",
    icon: "🕌",
  },
  {
    name: "আয়েশা (রা.)",
    subtitle: "জ্ঞান ও হাদিস বর্ণনায় গুরুত্বপূর্ণ সাহাবি",
    category: "সাহাবিদের জীবনী",
    reference: "হাদিস ও সাহাবিদের জীবনী",
    description:
      "আয়েশা (রা.) ছিলেন রাসুলুল্লাহ ﷺ-এর স্ত্রী। তিনি ইসলামী জ্ঞান ও হাদিস বর্ণনায় গুরুত্বপূর্ণ অবদান রাখেন। বহু সাহাবি তাঁর কাছ থেকে জ্ঞান অর্জন করেছেন।",
    lesson: "জ্ঞানচর্চা, শিক্ষা দেওয়া এবং সত্য সংরক্ষণ।",
    icon: "🌸",
  },
];

// গুরুত্বপূর্ণ ঐতিহাসিক ঘটনা
const islamicEvents = [
  {
    name: "বদরের যুদ্ধ",
    subtitle: "ইসলামের প্রাথমিক ইতিহাসের গুরুত্বপূর্ণ ঘটনা",
    category: "ইসলামের ইতিহাস",
    reference: "২ হিজরি; সূরা আল-আনফাল",
    description:
      "বদরের ঘটনা ২ হিজরিতে সংঘটিত হয়। এটি মুসলিম সম্প্রদায়ের ইতিহাসে একটি গুরুত্বপূর্ণ অধ্যায়। কুরআনের সূরা আল-আনফালে এ ঘটনার বিভিন্ন দিক, আল্লাহর সাহায্য এবং মুমিনদের শিক্ষা তুলে ধরা হয়েছে।",
    lesson: "ঐক্য, ধৈর্য, শৃঙ্খলা এবং আল্লাহর ওপর ভরসা।",
    icon: "🌟",
  },
  {
    name: "উহুদের ঘটনা",
    subtitle: "ভুল থেকে শিক্ষা ও দায়িত্ব পালনের গুরুত্ব",
    category: "ইসলামের ইতিহাস",
    reference: "৩ হিজরি; সূরা আলে ইমরান ৩:১২১–১৭৯",
    description:
      "উহুদের ঘটনা ৩ হিজরিতে মদিনার নিকটে সংঘটিত হয়। এ ঘটনা মুসলিম সমাজকে আনুগত্য, দায়িত্ব পালন, ধৈর্য এবং কঠিন সময়ে ঐক্য বজায় রাখার শিক্ষা দেয়।",
    lesson: "নেতৃত্বের নির্দেশ মানা, দায়িত্বশীলতা ও ভুল থেকে শিক্ষা নেওয়া।",
    icon: "⛰️",
  },
  {
    name: "খন্দকের যুদ্ধ",
    subtitle: "পরামর্শ ও সম্মিলিত প্রচেষ্টার শিক্ষা",
    category: "ইসলামের ইতিহাস",
    reference: "৫ হিজরি; সূরা আল-আহযাব",
    description:
      "খন্দকের ঘটনা ৫ হিজরিতে মদিনাকে কেন্দ্র করে সংঘটিত হয়। সাহাবিদের পরামর্শ ও সম্মিলিত প্রচেষ্টায় প্রতিরক্ষামূলক ব্যবস্থা নেওয়া হয়েছিল। এ ঘটনা পরামর্শ, পরিকল্পনা ও ঐক্যের গুরুত্ব তুলে ধরে।",
    lesson: "পরামর্শ করা, ঐক্যবদ্ধ থাকা এবং বিচক্ষণতার সঙ্গে কাজ করা।",
    icon: "🤝",
  },
  {
    name: "মদিনায় হিজরত",
    subtitle: "নতুন মুসলিম সমাজ গঠনের অধ্যায়",
    category: "ইসলামের ইতিহাস",
    reference: "৬২২ খ্রিষ্টাব্দ; ১ হিজরি",
    description:
      "মক্কা থেকে মদিনায় রাসুলুল্লাহ ﷺ ও মুসলমানদের হিজরত ইসলামের ইতিহাসে এক গুরুত্বপূর্ণ মোড়। মদিনায় মুসলিম সমাজের সংগঠন, ভ্রাতৃত্ব ও সামাজিক দায়িত্বের নতুন অধ্যায় শুরু হয়।",
    lesson: "ত্যাগ, ভ্রাতৃত্ব, পরিকল্পনা ও নতুনভাবে ভালো কাজ শুরু করা।",
    icon: "🕌",
  },
];

const categories = [
  { id: "prayer", label: "নামাজের ইতিহাস", icon: HistoryIcon },
  { id: "prophets", label: "নবীদের জীবনী", icon: BookOpen },
  { id: "companions", label: "সাহাবিদের জীবনী", icon: Users },
  { id: "events", label: "ইসলামের ইতিহাস", icon: Landmark },
];

export default function HistoryPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [activeTab, setActiveTab] = useState("prayer");
  const [search, setSearch] = useState("");
  const [selectedStory, setSelectedStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = useCallback(async () => {
    if (!selectedUserId) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/prayer?mode=history&userId=${encodeURIComponent(selectedUserId)}`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "History load failed");
      }

      setUsers(data.users || []);
      setHistory(data.history || []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [selectedUserId]);

  useEffect(() => {
    const storedUser = localStorage.getItem("prayerUser");

    if (!storedUser) {
      router.replace("/login");
      return;
    }

    try {
      const parsed = JSON.parse(storedUser);
      setUser(parsed);

      const id = parsed.id || parsed._id;

      if (id) {
        setSelectedUserId(String(id));
      } else {
        setError("User ID পাওয়া যায়নি। আবার লগইন করুন।");
        setLoading(false);
      }
    } catch {
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    if (selectedUserId) {
      fetchHistory();
    }
  }, [selectedUserId, fetchHistory]);

  const filteredHistory = useMemo(() => {
    return history
      .filter((item) => {
        if (!selectedDate) return true;
        return String(item.date).slice(0, 10) === selectedDate;
      })
      .slice()
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [history, selectedDate]);

  const storyList = useMemo(() => {
    const list =
      activeTab === "prophets"
        ? prophetStories
        : activeTab === "companions"
          ? companionStories
          : activeTab === "events"
            ? islamicEvents
            : [];

    const query = search.trim().toLowerCase();

    if (!query) return list;

    return list.filter((item) =>
      [
        item.name,
        item.subtitle,
        item.description,
        item.reference,
        item.lesson,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [activeTab, search]);

  const totalPrayers = filteredHistory.reduce((total, item) => {
    return (
      total +
      prayerNames.filter((prayer) => item[prayer.key] === true).length
    );
  }, 0);

  const completedDays = filteredHistory.filter((item) =>
    prayerNames.every((prayer) => item[prayer.key] === true)
  ).length;

  return (
    <main className="min-h-screen bg-[#F4F8F5] px-3 py-6 text-gray-800 sm:px-5 sm:py-10">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Hero */}
        <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#047857] px-6 py-9 text-white shadow-xl sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-5 -top-12 h-52 w-52 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-white/10 px-4 py-2 text-xs font-semibold text-amber-200 backdrop-blur">
              <Sparkles size={15} />
              ISLAMIC KNOWLEDGE CENTER
            </div>

            <h1 className="text-3xl font-extrabold leading-tight sm:text-5xl">
              ইসলামের ইতিহাস ও
              <span className="block text-amber-300">জ্ঞানভান্ডার</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-emerald-50/85 sm:text-base">
              নামাজের হাজিরা সংরক্ষণ করুন, নবী-রাসুলদের জীবন থেকে শিক্ষা নিন,
              সাহাবিদের আদর্শ জানুন এবং ইসলামের গুরুত্বপূর্ণ ইতিহাস পড়ুন।
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => setActiveTab("prayer")}
                className="rounded-xl bg-amber-300 px-5 py-3 text-sm font-bold text-emerald-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-amber-200"
              >
                নামাজের ইতিহাস দেখুন
              </button>

              <button
                onClick={() => setActiveTab("prophets")}
                className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                জীবনী পড়ুন
              </button>
            </div>
          </div>

          <div className="absolute bottom-7 right-8 hidden text-8xl opacity-20 lg:block">
            ☪
          </div>
        </section>

        {/* Category cards */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;
            const active = activeTab === category.id;

            return (
              <button
                key={category.id}
                onClick={() => {
                  setActiveTab(category.id);
                  setSearch("");
                }}
                className={`group rounded-2xl border p-4 text-left transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5 ${
                  active
                    ? "border-emerald-700 bg-emerald-900 text-white shadow-lg"
                    : "border-emerald-100 bg-white text-gray-700 hover:border-emerald-300"
                }`}
              >
                <div
                  className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${
                    active
                      ? "bg-white/15 text-amber-300"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  <Icon size={23} />
                </div>

                <h2 className="text-sm font-bold sm:text-base">
                  {category.label}
                </h2>

                <div
                  className={`mt-3 flex items-center gap-1 text-xs ${
                    active ? "text-emerald-100" : "text-gray-400"
                  }`}
                >
                  খুলুন <ChevronRight size={14} />
                </div>
              </button>
            );
          })}
        </section>

        {/* Prayer history */}
        {activeTab === "prayer" && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                  PERSONAL RECORD
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-emerald-950">
                  নামাজের হাজিরার ইতিহাস
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  আপনার সংরক্ষিত দৈনিক সালাতের রেকর্ড।
                </p>
              </div>

              <button
                onClick={fetchHistory}
                disabled={loading || !selectedUserId}
                className="rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-50"
              >
                রিফ্রেশ করুন
              </button>
            </div>

            {user?.role === "admin" && users.length > 0 && (
              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  সদস্য নির্বাচন করুন
                </label>

                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
                >
                  {users.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name || "Unknown User"}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <CalendarDays size={18} />
                তারিখ দিয়ে খুঁজুন
              </label>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-emerald-500"
              />

              {selectedDate && (
                <button
                  onClick={() => setSelectedDate("")}
                  className="mt-3 text-sm font-medium text-emerald-700 hover:underline"
                >
                  তারিখের ফিল্টার মুছুন
                </button>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex min-h-48 items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                  <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">মোট রেকর্ড</p>
                    <p className="mt-2 text-3xl font-extrabold text-emerald-800">
                      {filteredHistory.length}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">দিন</p>
                  </div>

                  <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">সম্পন্ন নামাজ</p>
                    <p className="mt-2 text-3xl font-extrabold text-emerald-800">
                      {totalPrayers}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">ওয়াক্ত</p>
                  </div>

                  <div className="col-span-2 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm lg:col-span-1">
                    <p className="text-sm text-gray-500">পাঁচ ওয়াক্ত সম্পন্ন</p>
                    <p className="mt-2 text-3xl font-extrabold text-amber-700">
                      {completedDays}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">পূর্ণ দিন</p>
                  </div>
                </div>

                {filteredHistory.length === 0 ? (
                  <div className="rounded-2xl border border-emerald-100 bg-white p-10 text-center shadow-sm">
                    <HistoryIcon className="mx-auto mb-3 text-gray-300" size={42} />
                    <h2 className="font-bold text-gray-700">
                      কোনো ইতিহাস পাওয়া যায়নি
                    </h2>
                    <p className="mt-2 text-sm text-gray-500">
                      এই তারিখে কোনো হাজিরার তথ্য সংরক্ষিত নেই।
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredHistory.map((item) => {
                      const completed = prayerNames.filter(
                        (prayer) => item[prayer.key] === true
                      ).length;

                      return (
                        <article
                          key={item._id || item.date}
                          className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition hover:shadow-md"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
                            <div>
                              <h3 className="font-bold text-emerald-950">
                                {new Date(
                                  `${String(item.date).slice(0, 10)}T00:00:00`
                                ).toLocaleDateString("bn-BD", {
                                  day: "numeric",
                                  month: "long",
                                  year: "numeric",
                                })}
                              </h3>
                              <p className="mt-1 text-xs text-gray-500">
                                দৈনিক সালাতের হাজিরা
                              </p>
                            </div>

                            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700">
                              {completed}/5 সম্পন্ন
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-5">
                            {prayerNames.map((prayer) => {
                              const done = item[prayer.key] === true;

                              return (
                                <div
                                  key={prayer.key}
                                  className={`rounded-xl p-3 text-center ${
                                    done
                                      ? "bg-emerald-50 text-emerald-800"
                                      : "bg-gray-50 text-gray-500"
                                  }`}
                                >
                                  {done ? (
                                    <CheckCircle2
                                      className="mx-auto mb-2 text-emerald-600"
                                      size={23}
                                    />
                                  ) : (
                                    <XCircle
                                      className="mx-auto mb-2 text-gray-400"
                                      size={23}
                                    />
                                  )}

                                  <p className="text-sm font-semibold">
                                    {prayer.label}
                                  </p>
                                  <p className="mt-1 text-xs">
                                    {done ? "সম্পন্ন" : "বাকি"}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* Stories sections */}
        {activeTab !== "prayer" && (
          <section className="space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                LEARN ISLAMIC HISTORY
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-emerald-950">
                {categories.find((item) => item.id === activeTab)?.label}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                পড়ুন, জানুন এবং জীবনের জন্য শিক্ষাগুলো গ্রহণ করুন।
              </p>
            </div>

            <div className="relative">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={19}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="নাম অথবা বিষয় দিয়ে খুঁজুন..."
                className="w-full rounded-2xl border border-emerald-100 bg-white py-4 pl-12 pr-4 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {storyList.map((story, index) => (
                <article
                  key={story.name}
                  className="group flex flex-col rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-2xl">
                      {story.icon}
                    </div>
                    <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-700">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold text-emerald-950">
                    {story.name}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-emerald-700">
                    {story.subtitle}
                  </p>

                  <p className="mt-4 line-clamp-3 flex-1 text-sm leading-7 text-gray-500">
                    {story.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4 text-xs text-gray-400">
                    <BookMarked size={15} className="text-emerald-600" />
                    <span className="line-clamp-1">{story.reference}</span>
                  </div>

                  <button
                    onClick={() => setSelectedStory(story)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
                  >
                    বিস্তারিত পড়ুন
                    <ChevronRight size={17} />
                  </button>
                </article>
              ))}
            </div>

            {storyList.length === 0 && (
              <div className="rounded-2xl border border-emerald-100 bg-white p-10 text-center">
                <Search className="mx-auto mb-3 text-gray-300" size={38} />
                <p className="font-semibold text-gray-700">
                  কোনো তথ্য পাওয়া যায়নি।
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  অন্য শব্দ দিয়ে খুঁজে দেখুন।
                </p>
              </div>
            )}
          </section>
        )}

        {/* Reading modal */}
        {selectedStory && (
          <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-5"
            onClick={() => setSelectedStory(null)}
          >
            <article
              role="dialog"
              aria-modal="true"
              aria-labelledby="story-title"
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative overflow-hidden bg-gradient-to-br from-[#022C22] to-[#047857] p-6 text-white sm:p-8">
                <button
                  onClick={() => setSelectedStory(null)}
                  aria-label="বন্ধ করুন"
                  className="absolute right-4 top-4 rounded-full bg-white/15 p-2 transition hover:bg-white/25"
                >
                  <X size={20} />
                </button>

                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-3xl">
                  {selectedStory.icon}
                </div>

                <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  {selectedStory.category}
                </p>
                <h2
                  id="story-title"
                  className="mt-2 pr-8 text-2xl font-extrabold sm:text-3xl"
                >
                  {selectedStory.name}
                </h2>
                <p className="mt-2 text-sm text-emerald-50">
                  {selectedStory.subtitle}
                </p>
              </div>

              <div className="space-y-5 p-6 sm:p-8">
                <div>
                  <h3 className="mb-2 flex items-center gap-2 font-bold text-emerald-900">
                    <BookOpen size={19} />
                    সংক্ষিপ্ত জীবনী ও ঘটনা
                  </h3>
                  <p className="text-sm leading-8 text-gray-600">
                    {selectedStory.description}
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                  <h3 className="mb-2 flex items-center gap-2 font-bold text-amber-800">
                    <Sparkles size={18} />
                    আমাদের জন্য শিক্ষা
                  </h3>
                  <p className="text-sm leading-7 text-amber-900">
                    {selectedStory.lesson}
                  </p>
                </div>

                <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4">
                  <BookMarked
                    className="mt-0.5 shrink-0 text-emerald-700"
                    size={19}
                  />
                  <div>
                    <p className="text-xs font-bold text-gray-500">
                      পড়ার সূত্র
                    </p>
                    <p className="mt-1 text-sm font-semibold text-gray-700">
                      {selectedStory.reference}
                    </p>
                  </div>
                </div>

                <p className="text-xs leading-6 text-gray-400">
                  এটি একটি সংক্ষিপ্ত শিক্ষামূলক পরিচিতি। বিস্তারিত জানার জন্য
                  উল্লেখিত কুরআনের আয়াত, নির্ভরযোগ্য সীরাত ও ইতিহাসের বই পড়ুন।
                </p>

                <button
                  onClick={() => setSelectedStory(null)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 px-5 py-3 font-bold text-white transition hover:bg-emerald-700"
                >
                  <ArrowLeft size={17} />
                  ফিরে যান
                </button>
              </div>
            </article>
          </div>
        )}

        {/* Footer note */}
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 text-center shadow-sm">
          <div className="mb-2 flex items-center justify-center gap-2 text-emerald-800">
            <ScrollText size={19} />
            <span className="font-bold">জ্ঞান অর্জন একটি চলমান যাত্রা</span>
          </div>
          <p className="text-xs leading-6 text-gray-500">
            ইসলামের ইতিহাস পড়ুন নির্ভরযোগ্য সূত্র থেকে। কোনো বিষয়ে মতভেদ থাকলে
            যোগ্য আলেমের ব্যাখ্যা গ্রহণ করুন।
          </p>
        </div>
      </div>
    </main>
  );
}
