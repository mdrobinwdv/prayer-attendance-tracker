
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import {
  getAdminUser,
  isValidObjectId,
} from "@/lib/auth";

export async function GET() {
  try {
    await connectDB();

    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Admin permission required!" },
        { status: 403 }
      );
    }

    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Admin Users GET Error:", error);

    return NextResponse.json(
      { success: false, message: "সদস্যদের তথ্য পাওয়া যায়নি!" },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    await connectDB();

    const admin = await getAdminUser();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Admin permission required!" },
        { status: 403 }
      );
    }

    const { userId, status } = await req.json();

    if (!isValidObjectId(userId)) {
      return NextResponse.json(
        { success: false, message: "User ID সঠিক নয়!" },
        { status: 400 }
      );
    }

    if (!["approved", "rejected", "pending"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Status সঠিক নয়!" },
        { status: 400 }
      );
    }

    const targetUser = await User.findById(userId);

    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: "সদস্য পাওয়া যায়নি!" },
        { status: 404 }
      );
    }

    if (targetUser.role === "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Admin অ্যাকাউন্টের Status পরিবর্তন করা যাবে না!",
        },
        { status: 403 }
      );
    }

    targetUser.status = status;
    await targetUser.save();

    const updatedUser = targetUser.toObject();
    delete updatedUser.password;

    return NextResponse.json({
      success: true,
      message: "সদস্যের Status আপডেট হয়েছে!",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Admin Users PATCH Error:", error);

    return NextResponse.json(
      { success: false, message: "Status আপডেট করা যায়নি!" },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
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
    const id = searchParams.get("id");

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "User ID সঠিক নয়!" },
        { status: 400 }
      );
    }

    const targetUser = await User.findById(id);

    if (!targetUser) {
      return NextResponse.json(
        { success: false, message: "সদস্য পাওয়া যায়নি!" },
        { status: 404 }
      );
    }

    if (targetUser.role === "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Admin অ্যাকাউন্ট Delete করা যাবে না!",
        },
        { status: 403 }
      );
    }

    await User.deleteOne({ _id: targetUser._id });

    return NextResponse.json({
      success: true,
      message: "সদস্য Delete করা হয়েছে!",
    });
  } catch (error) {
    console.error("Admin Users DELETE Error:", error);

    return NextResponse.json(
      { success: false, message: "সদস্য Delete করা যায়নি!" },
      { status: 500 }
    );
  }
}
