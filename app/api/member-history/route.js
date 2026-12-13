
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import {
  getMonthlyAttendance,
  isValidMonth,
} from "@/lib/attendance-report";

export async function GET(req) {
  try {
    await connectDB();

    // বর্তমান Login করা সদস্য যাচাই
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "আপনার অ্যাকাউন্ট অনুমোদিত নয় অথবা Login করা নেই!",
        },
        { status: 403 }
      );
    }

    // Request থেকে মাসের তথ্য নেওয়া
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month");

    if (!isValidMonth(month)) {
      return NextResponse.json(
        {
          success: false,
          message: "মাসের তথ্য সঠিক নয়!",
        },
        { status: 400 }
      );
    }

    // শুধু নিজের Attendance Report পাওয়া যাবে
    const report = await getMonthlyAttendance(
      currentUser,
      month
    );

    return NextResponse.json({
      success: true,
      ...report,
    });
  } catch (error) {
    console.error("Member History Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "আপনার মাসিক রিপোর্ট পাওয়া যায়নি!",
      },
      { status: 500 }
    );
  }
}
