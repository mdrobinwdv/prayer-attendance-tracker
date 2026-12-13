import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req) {
  try {
    await connectDB();

    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "ইমেইল এবং পাসওয়ার্ড অবশ্যই দিতে হবে।" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user) {
      return NextResponse.json(
        { success: false, message: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে!" },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: "ইমেইল বা পাসওয়ার্ড ভুল হয়েছে!" },
        { status: 401 }
      );
    }

    // চেক করা হচ্ছে লগইনকারী ব্যক্তিই আসল অ্যাডমিন কি না
    const isAdmin = normalizedEmail === adminEmail || user.role === "admin";

    // অ্যাডমিন না হলে স্ট্যাটাস চেক করবে
    if (!isAdmin) {
      if (user.status === "pending") {
        return NextResponse.json(
          { success: false, message: "আপনার অ্যাকাউন্টটি এখনো অ্যাডমিন অনুমোদন করেননি।" },
          { status: 403 }
        );
      }

      if (user.status === "rejected") {
        return NextResponse.json(
          { success: false, message: "আপনার অ্যাকাউন্টটি বাতিল (Rejected) করা হয়েছে।" },
          { status: 403 }
        );
      }
    } else if (user.role !== "admin" || user.status !== "approved") {
      // আপনার .env ইমেইল দিয়ে লগইন করলে অটোমেটিক ডেটাবেসে admin ও approved করে নেবে
      user.role = "admin";
      user.status = "approved";
      await user.save();
    }

    const userData = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: isAdmin ? "admin" : user.role,
      status: isAdmin ? "approved" : user.status,
    };

    const response = NextResponse.json(
      {
        success: true,
        message: "লগইন সফল হয়েছে!",
        user: userData,
      },
      { status: 200 }
    );

    // ব্রাউজারে নিরাপদ কুকি সেট করা (৭ দিনের জন্য)
    response.cookies.set("salat_user", JSON.stringify(userData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json(
      { success: false, message: "সার্ভারে সমস্যা হয়েছে!" },
      { status: 500 }
    );
  }
}
