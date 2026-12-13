import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import Prayer from "@/models/Prayer";
import User from "@/models/User";

import {
  getCurrentUser,
  getAdminUser,
  isValidObjectId,
} from "@/lib/auth";
export async function GET(req) {
  try {
    await connectDB();

    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "অনুগ্রহ করে Login করুন!" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode");

    // HISTORY MODE
    if (mode === "history") {
      const admin = await getAdminUser();

      let targetUser = currentUser;

      if (admin) {
        const requestedUserId = searchParams.get("userId");

        if (requestedUserId) {
          if (!isValidObjectId(requestedUserId)) {
            return NextResponse.json(
              { success: false, message: "User ID সঠিক নয়!" },
              { status: 400 }
            );
          }

          const selectedUser = await User.findById(requestedUserId)
            .select("-password");

          if (!selectedUser || selectedUser.status !== "approved") {
            return NextResponse.json(
              { success: false, message: "অনুমোদিত সদস্য পাওয়া যায়নি!" },
              { status: 404 }
            );
          }

          targetUser = selectedUser;
        }
      }

      const users = admin
        ? await User.find({ status: "approved" })
            .select("name email role")
            .sort({ name: 1 })
            .lean()
        : [{
            _id: currentUser._id,
            name: currentUser.name,
            email: currentUser.email,
            role: currentUser.role,
          }];

      const history = await Prayer.find({
        userId: targetUser._id,
      })
        .sort({ date: -1 })
        .lean();

      return NextResponse.json({
        success: true,
        users,
        history,
      });
    }

    // LEADERBOARD MODE
    if (mode === "leaderboard") {
      const users = await User.find({ status: "approved" })
        .select("name email role")
        .sort({ name: 1 })
        .lean();

      const allPrayers = await Prayer.find({})
        .sort({ date: -1 })
        .lean();

      return NextResponse.json({
        success: true,
        users,
        allPrayers,
      });
    }

    // DEFAULT: দৈনিক হাজিরা
    const requestedDate = searchParams.get("date");
    const date = requestedDate || getTodayDateBD();

    if (!isValidDate(date)) {
      return NextResponse.json(
        { success: false, message: "তারিখ সঠিক নয়!" },
        { status: 400 }
      );
    }

    const users = await User.find({ status: "approved" })
      .select("name email role")
      .sort({ name: 1 })
      .lean();

    const prayers = await Prayer.find({ date }).lean();

    return NextResponse.json({
      success: true,
      date,
      users,
      prayers,
    });
  } catch (error) {
    console.error("Prayer GET Error:", error);

    return NextResponse.json(
      { success: false, message: "হাজিরার তথ্য লোড করা যায়নি!" },
      { status: 500 }
    );
  }
}
