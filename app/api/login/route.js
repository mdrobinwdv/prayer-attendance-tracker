
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import {
  createSessionToken,
  COOKIE_NAME,
  SESSION_DURATION,
} from "@/lib/auth";

export async function POST(req) {
  try {
    await connectDB();

    const { email, password } = await req.json();

    if (!email?.trim() || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Email এবং Password দিতে হবে!",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Email অথবা Password সঠিক নয়!",
        },
        { status: 401 }
      );
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return NextResponse.json(
        {
          success: false,
          message: "Email অথবা Password সঠিক নয়!",
        },
        { status: 401 }
      );
    }

    const adminEmail = process.env.ADMIN_EMAIL
      ?.trim()
      .toLowerCase();

    const isConfiguredAdmin =
      Boolean(adminEmail) && normalizedEmail === adminEmail;

    // নির্ধারিত Admin অ্যাকাউন্ট
    if (isConfiguredAdmin) {
      user.role = "admin";
      user.status = "approved";
      await user.save();
    } else {
      // অন্য কোনো Admin অ্যাকাউন্টকে অনুমতি দেওয়া হবে না
      if (user.role === "admin") {
        return NextResponse.json(
          {
            success: false,
            message: "এই Admin অ্যাকাউন্টের অনুমতি নেই!",
          },
          { status: 403 }
        );
      }

      if (user.status === "pending") {
        return NextResponse.json(
          {
            success: false,
            message: "আপনার অ্যাকাউন্টটি Admin অনুমোদনের অপেক্ষায় আছে!",
          },
          { status: 403 }
        );
      }

      if (user.status === "rejected") {
        return NextResponse.json(
          {
            success: false,
            message: "আপনার অ্যাকাউন্টটি অনুমোদিত হয়নি!",
          },
          { status: 403 }
        );
      }
    }

    if (user.status !== "approved") {
      return NextResponse.json(
        {
          success: false,
          message: "আপনার অ্যাকাউন্টটি অনুমোদিত নয়!",
        },
        { status: 403 }
      );
    }

    const userData = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    };

    const token = createSessionToken(user._id);

    const response = NextResponse.json({
      success: true,
      message: "Login successful!",
      user: userData,
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: SESSION_DURATION,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Login করতে সমস্যা হয়েছে!",
      },
      { status: 500 }
    );
  }
}
