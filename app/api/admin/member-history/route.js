
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import Prayer from "@/models/Prayer";

// Admin verification
async function verifyAdmin() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("salat_user");

  if (!sessionCookie) return false;

  try {
    const user = JSON.parse(sessionCookie.value);

    const adminEmail = process.env.ADMIN_EMAIL
      ?.trim()
      .toLowerCase();

    return (
      user.role === "admin" &&
      user.email?.trim().toLowerCase() === adminEmail
    );
  } catch {
    return false;
  }
}

// GET: নির্দিষ্ট সদস্যের মাসিক হাজিরা
export async function GET(req) {
  try {
    // ১. Admin verification
    const isAdmin = await verifyAdmin();

    if (!isAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: "অনুমতি নেই! শুধু Admin এই তথ্য দেখতে পারবেন।",
        },
        { status: 403 }
      );
    }

    // ২. Database connection
    await connectDB();

    // ৩. URL থেকে userId এবং month নেওয়া
    const { searchParams } = new URL(req.url);

    const userId = searchParams.get("userId");
    const month = searchParams.get("month");

    // ৪. Validation
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json(
        {
          success: false,
          message: "সঠিক User ID দেওয়া হয়নি।",
        },
        { status: 400 }
      );
    }

    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return NextResponse.json(
        {
          success: false,
          message: "সঠিক মাস নির্বাচন করুন। (YYYY-MM)",
        },
        { status: 400 }
      );
    }

    const [year, monthNumber] = month.split("-").map(Number);

    if (monthNumber < 1 || monthNumber > 12) {
      return NextResponse.json(
        {
          success: false,
          message: "মাসের মান সঠিক নয়।",
        },
        { status: 400 }
      );
    }

    // ৫. মাসের শুরু এবং শেষ তারিখ
    const startDate = `${month}-01`;

    const lastDay = new Date(
      Date.UTC(year, monthNumber, 0)
    ).getUTCDate();

    const endDate = `${month}-${String(lastDay).padStart(2, "0")}`;

    // ৬. Database থেকে হাজিরা সংগ্রহ
    const records = await Prayer.find({
      userId,
      date: {
        $gte: startDate,
        $lte: endDate,
      },
    })
      .select(
        "userId userName date fajr dhuhr asr maghrib isha totalPrayed"
      )
      .sort({ date: 1 })
      .lean();

    // ৭. প্রতিদিনের পাঁচ ওয়াক্তের রিপোর্ট তৈরি
    const prayerKeys = [
      "fajr",
      "dhuhr",
      "asr",
      "maghrib",
      "isha",
    ];

    const attendanceMap = new Map(
      records.map((record) => [record.date, record])
    );

    const dailyAttendance = Array.from(
      { length: lastDay },
      (_, index) => {
        const day = index + 1;

        const date = `${month}-${String(day).padStart(2, "0")}`;

        const record = attendanceMap.get(date);

        const prayers = record
          ? Object.fromEntries(
              prayerKeys.map((key) => [
                key,
                Boolean(record[key]),
              ])
            )
          : Object.fromEntries(
              prayerKeys.map((key) => [key, false])
            );

        const totalPrayed = prayerKeys.filter(
          (key) => prayers[key]
        ).length;

        return {
          date,
          day,
          prayers,
          totalPrayed,
          hasAttendance: Boolean(record),
          userName: record?.userName || "",
        };
      }
    );

    // ৮. মাসিক Statistics
    const totalPrayed = dailyAttendance.reduce(
      (sum, day) => sum + day.totalPrayed,
      0
    );

    const totalPossiblePrayers = lastDay * 5;

    const attendanceDays = dailyAttendance.filter(
      (day) => day.hasAttendance
    ).length;

    const fullPrayerDays = dailyAttendance.filter(
      (day) => day.totalPrayed === 5
    ).length;

    const emptyDays = dailyAttendance.filter(
      (day) => day.totalPrayed === 0
    ).length;

    const prayerSummary = Object.fromEntries(
      prayerKeys.map((key) => [
        key,
        dailyAttendance.filter(
          (day) => day.prayers[key]
        ).length,
      ])
    );

    return NextResponse.json(
      {
        success: true,
        month,
        userId,
        userName: records[0]?.userName || "",
        statistics: {
          totalDays: lastDay,
          totalPrayed,
          totalPossiblePrayers,
          attendanceDays,
          fullPrayerDays,
          emptyDays,
          missedPrayers: totalPossiblePrayers - totalPrayed,
          completionPercentage:
            totalPossiblePrayers > 0
              ? Number(
                  (
                    (totalPrayed / totalPossiblePrayers) *
                    100
                  ).toFixed(1)
                )
              : 0,
          prayerSummary,
        },
        dailyAttendance,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Member History API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "সদস্যের মাসিক হাজিরা আনতে সমস্যা হয়েছে।",
      },
      { status: 500 }
    );
  }
}
