
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import User from "@/models/User";

const COOKIE_NAME = "salat_user";
const SESSION_DURATION = 7 * 24 * 60 * 60;

function getSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET must be at least 32 characters long."
    );
  }

  return secret;
}

function sign(value) {
  return createHmac("sha256", getSecret())
    .update(value)
    .digest("base64url");
}

// নিরাপদ Session Token তৈরি
export function createSessionToken(userId) {
  const payload = {
    userId: userId.toString(),
    exp: Math.floor(Date.now() / 1000) + SESSION_DURATION,
  };

  const encodedPayload = Buffer
    .from(JSON.stringify(payload))
    .toString("base64url");

  const signature = sign(encodedPayload);

  return `${encodedPayload}.${signature}`;
}

// Session Token যাচাই
export function verifySessionToken(token) {
  try {
    if (!token || typeof token !== "string") return null;

    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [encodedPayload, receivedSignature] = parts;

    const expectedSignature = sign(encodedPayload);

    const receivedBuffer = Buffer.from(receivedSignature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    );

    if (
      !payload.userId ||
      !/^[a-f\d]{24}$/i.test(payload.userId) ||
      !payload.exp ||
      payload.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

// Cookie যাচাই করে Database থেকে আসল User বের করা
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(COOKIE_NAME);

    if (!sessionCookie?.value) return null;

    const session = verifySessionToken(sessionCookie.value);
    if (!session) return null;

    const user = await User.findById(session.userId).select("-password");

    if (!user || user.status !== "approved") {
      return null;
    }

    return user;
  } catch (error) {
    console.error("getCurrentUser Error:", error);
    return null;
  }
}

// শুধু নির্ধারিত Admin-এর অনুমতি
export async function getAdminUser() {
  const user = await getCurrentUser();

  if (!user) return null;

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (
    !adminEmail ||
    user.role !== "admin" ||
    user.email.toLowerCase() !== adminEmail
  ) {
    return null;
  }

  return user;
}

// ObjectId যাচাই
export function isValidObjectId(id) {
  return (
    typeof id === "string" &&
    /^[a-f\d]{24}$/i.test(id)
  );
}

export { COOKIE_NAME, SESSION_DURATION };
