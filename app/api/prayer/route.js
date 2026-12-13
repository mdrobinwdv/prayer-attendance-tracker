import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Prayer from "@/models/Prayer";
import User from "@/models/User";

// বাংলাদেশের বর্তমান তারিখ (YYYY-MM-DD)
function getTodayDateBD() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
}

// কুকি থেকে বর্তমান ইউজার বের করা
async function getSessionUser() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("salat_user");
  if (!sessionCookie) return null;
  try {
    return JSON.parse(sessionCookie.value);
  } catch {
    return null;
  }
}

// ১. আজকের বা নির্দিষ্ট তারিখের শুধুমাত্র অনুমোদিত (Approved) ইউজারদের নামাজের রেকর্ড আনা
export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") || getTodayDateBD();

    const users = await User.find({ status: "approved" }, "name email role").lean();
    const prayers = await Prayer.find({ date }).lean();

    return NextResponse.json({ success: true, date, users, prayers });
  } catch (error) {
    console.error("Prayer GET Error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// ২. ইউজার বা অ্যাডমিনের নিজের আজকের হাজিরা সেভ করা (POST)
export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const sessionUser = await getSessionUser();

    const currentUserId = body.currentUserId || sessionUser?.id;
    const prayerName = body.prayer || body.prayerName;
    const date = body.date || body.customDate || getTodayDateBD();

    const validPrayers = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
    if (!currentUserId || !validPrayers.includes(prayerName)) {
      return NextResponse.json(
        { success: false, message: "প্রয়োজনীয় তথ্য বা ওয়াক্ত পাওয়া যায়নি!" },
        { status: 400 }
      );
    }

    const currentUser = await User.findById(currentUserId);
    if (!currentUser || currentUser.status !== "approved") {
      return NextResponse.json(
        { success: false, message: "আপনার অ্যাকাউন্টটি অনুমোদিত নয়!" },
        { status: 403 }
      );
    }

    const today = getTodayDateBD();

    if (currentUser.role !== "admin" && date !== today) {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র আজকের হাজিরা দিতে পারবেন!" },
        { status: 403 }
      );
    }

    const userObjectId = new mongoose.Types.ObjectId(currentUserId);
    const existingRecord = await Prayer.findOne({ userId: userObjectId, date });

    if (
      currentUser.role !== "admin" &&
      existingRecord &&
      existingRecord[prayerName] === true
    ) {
      return NextResponse.json(
        { success: false, message: "একবার সাবমিট করার পর আর পরিবর্তন করা যাবে না!" },
        { status: 403 }
      );
    }

    const newValue =
      currentUser.role === "admin" && existingRecord
        ? !existingRecord[prayerName]
        : true;

    const updatedRecord = await Prayer.findOneAndUpdate(
      { userId: userObjectId, date },
      {
        $set: {
          userId: userObjectId,
          userName: currentUser.name,
          date,
          [prayerName]: newValue,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    updatedRecord.totalPrayed = validPrayers.filter(
      (k) => updatedRecord[k] === true
    ).length;
    await updatedRecord.save();

    return NextResponse.json({
      success: true,
      data: updatedRecord,
      message: "হাজিরা আপডেট হয়েছে!",
    });
  } catch (error) {
    console.error("Prayer POST Error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}

// ৩. অ্যাডমিন কর্তৃক যেকোনো সদস্যের যেকোনো তারিখের হাজিরা পরিবর্তন (PATCH)
export async function PATCH(req) {
  try {
    await connectDB();
    const sessionUser = await getSessionUser();
    const body = await req.json();

    const { userId, prayer, value, date } = body;
    const validPrayers = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

    if (!sessionUser || sessionUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "শুধুমাত্র অ্যাডমিন এই পরিবর্তন করতে পারবেন!" },
        { status: 403 }
      );
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: "সদস্য খুঁজে পাওয়া যায়নি!" },
        { status: 404 }
      );
    }

    const dateToUpdate = date || getTodayDateBD();
    const targetObjectId = new mongoose.Types.ObjectId(userId);

    const updatedRecord = await Prayer.findOneAndUpdate(
      { userId: targetObjectId, date: dateToUpdate },
      {
        $set: {
          userId: targetObjectId,
          userName: targetUser.name,
          date: dateToUpdate,
          [prayer]: Boolean(value),
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    updatedRecord.totalPrayed = validPrayers.filter(
      (k) => updatedRecord[k] === true
    ).length;
    await updatedRecord.save();

    return NextResponse.json({
      success: true,
      data: updatedRecord,
      message: "অ্যাডমিন আপডেট সফল হয়েছে!",
    });
  } catch (error) {
    console.error("Prayer PATCH Error:", error);
    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
