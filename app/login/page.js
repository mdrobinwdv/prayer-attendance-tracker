"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        credentials: "include", // ব্রাউজারে নিরাপদ কুকি সেভ করার জন্য
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok && data.success) {
        // ইউজারের তথ্য ব্রাউজারে সেভ রাখা হচ্ছে
        localStorage.setItem("prayerUser", JSON.stringify(data.user));

        // অ্যাডমিন হলে সরাসরি /admin পেজে যাবে, সাধারণ ইউজার হলে / পেজে যাবে
        if (data.user?.role === "admin") {
          router.push("/admin");
        } else {
          router.push("/");
        }
      } else {
        setError(data.message || "লগইন ব্যর্থ হয়েছে!");
      }
    } catch (err) {
      setLoading(false);
      setError("সার্ভারের সাথে সংযোগ দেওয়া যাচ্ছে না!");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold text-center text-emerald-700 mb-6">
          লগইন করুন
        </h2>
        {error && (
          <p className="bg-red-100 text-red-600 p-2 rounded mb-4 text-sm text-center">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="ইমেইল"
            required
            className="w-full p-3 border rounded-lg focus:outline-emerald-600 text-black"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="পাসওয়ার্ড"
            required
            className="w-full p-3 border rounded-lg focus:outline-emerald-600 text-black"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-3 rounded-lg font-semibold hover:bg-emerald-700 transition"
          >
            {loading ? "লগইন হচ্ছে..." : "লগইন"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-4">
          অ্যাকাউন্ট নেই?{" "}
          <Link
            href="/register"
            className="text-emerald-600 font-semibold hover:underline"
          >
            রেজিস্ট্রেশন করুন
          </Link>
        </p>
      </div>
    </div>
  );
}
