import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

// কুকি থেকে অ্যাডমিন যাচাই করার হেল্পার ফাংশন
async function verifyAdmin() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("salat_user");

  if (!sessionCookie) return false;

  try {
    const user = JSON.parse(sessionCookie.value);
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    return user.role === "admin" && user.email?.toLowerCase() === adminEmail;
  } catch {
    return false;
  }
}

// ১. সব ইউজারের তালিকা আনা (GET)
export async function GET() {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "অনুমতি নেই (Unauthorized)!" },
        { status: 403 }
      );
    }

    await connectDB();
    // পাসওয়ার্ড বাদে সব ইউজার নতুন থেকে পুরনো ক্রমে আনা হচ্ছে
    const users = await User.find({}).select("-password").sort({ createdAt: -1 });

    return NextResponse.json({ success: true, users }, { status: 200 });
  } catch (error) {
    console.error("Admin Fetch Users Error:", error);
    return NextResponse.json(
      { success: false, message: "ইউজারদের তথ্য আনতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}

// ২. ইউজার Approve বা Reject করা (PATCH)
export async function PATCH(req) {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "অনুমতি নেই!" },
        { status: 403 }
      );
    }

    await connectDB();
    const { userId, status } = await req.json();

    if (!userId || !["approved", "rejected", "pending"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "সঠিক তথ্য দেওয়া হয়নি।" },
        { status: 400 }
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { status },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, message: "ইউজার খুঁজে পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `ইউজারের স্ট্যাটাস '${status}' করা হয়েছে।`,
        user: updatedUser,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admin Update Status Error:", error);
    return NextResponse.json(
      { success: false, message: "স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}

// ৩. ইউজার ডিলিট করা (DELETE)
export async function DELETE(req) {
  try {
    const isAdmin = await verifyAdmin();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "অনুমতি নেই!" },
        { status: 403 }
      );
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("id");

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "ইউজার আইডি পাওয়া যায়নি।" },
        { status: 400 }
      );
    }

    await User.findByIdAndDelete(userId);

    return NextResponse.json(
      { success: true, message: "ইউজার সফলভাবে ডিলিট করা হয়েছে।" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Admin Delete User Error:", error);
    return NextResponse.json(
      { success: false, message: "ইউজার ডিলিট করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
