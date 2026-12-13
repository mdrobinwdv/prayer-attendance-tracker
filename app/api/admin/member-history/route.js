
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import {
  getAdminUser,
  isValidObjectId,
} from "@/lib/auth";
import {
  getMonthlyAttendance,
  isValidMonth,
} from "@/lib/attendance-report";

export async function GET(req) {
  try {
    await connectDB();

    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Admin permission required!" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);

    const userId = searchParams.get("userId");
    const month = searchParams.get("month");

    if (!isValidObjectId(userId)) {
      return NextResponse.json(
        { success: false, message: "User ID সঠিক নয়!" },
        { status: 400 }
      );
    }

    if (!isValidMonth(month)) {
      return NextResponse.json(
        { success: false, message: "মাসের তথ্য সঠিক নয়!" },
        { status: 400 }
      );
    }

    const targetUser = await User.findById(userId).select("-password");

    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: "সদস্য পাওয়া যায়নি!" },
        { status: 404 }
      );
    }

    if (targetUser.status !== "approved") {
      return NextResponse.json(
        {
          success: false,
          message: "এই সদস্যের অ্যাকাউন্ট অনুমোদিত নয়!",
        },
        { status: 403 }
      );
    }

    const report = await getMonthlyAttendance(targetUser, month);

    return NextResponse.json({
      success: true,
      ...report,
    });
  } catch (error) {
    console.error("Admin Member History Error:", error);

    return NextResponse.json(
      { success: false, message: "মাসিক রিপোর্ট পাওয়া যায়নি!" },
      { status: 500 }
    );
  }
}
