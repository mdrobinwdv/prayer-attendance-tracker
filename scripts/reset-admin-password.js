import nextEnv from "@next/env";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { createInterface } from "node:readline/promises";
import User from "../models/User.js";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function main() {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const uri = process.env.MONGODB_URI;

    if (!email || !uri) {
      throw new Error("ADMIN_EMAIL অথবা MONGODB_URI পাওয়া যায়নি!");
    }

    const password = await rl.question("Enter new Admin password: ");

    if (password.length < 8) {
      throw new Error("Password কমপক্ষে 8 অক্ষরের হতে হবে!");
    }

    await mongoose.connect(uri);

    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await User.updateOne(
      { email },
      {
        $set: {
          password: hashedPassword,
          role: "admin",
          status: "approved",
        },
      }
    );

    if (result.matchedCount === 0) {
      console.log("Admin Account পাওয়া যায়নি!");
    } else {
      console.log("Admin Password সফলভাবে Reset হয়েছে!");
    }
  } catch (error) {
    console.error("Reset Error:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

main();
