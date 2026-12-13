
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Search,
  ShieldCheck,
  UserRound,
  Loader2,
  AlertCircle,
  Mail,
} from "lucide-react";

export default function MembersPage() {
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("prayerUser");

    if (!storedUser) {
      router.replace("/login");
      return;
    }

    fetchMembers();
  }, [router]);

  async function fetchMembers() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/prayer");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Members load failed");
      }

      setUsers(data.users || []);
    } catch (err) {
      setError(err.message || "Members load failed");
    } finally {
      setLoading(false);
    }
  }

  const filteredUsers = users.filter((user) => {
    const name = (user.name || "").toLowerCase();
    const email = (user.email || "").toLowerCase();
    const query = search.toLowerCase();

    return name.includes(query) || email.includes(query);
  });

  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Users size={34} />
          </div>

          <h1 className="text-3xl font-bold text-emerald-950 md:text-4xl">
            Our Members
          </h1>

          <p className="mt-2 text-gray-500">
            আমাদের সালাত ট্র্যাকারের সকল সদস্য
          </p>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">মোট সদস্য</p>
            <h2 className="mt-2 text-3xl font-bold text-emerald-800">
              {users.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">সার্চ করা সদস্য</p>
            <h2 className="mt-2 text-3xl font-bold text-emerald-800">
              {filteredUsers.length}
            </h2>
          </div>
        </div>

        <div className="relative mb-6">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={20}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="সদস্যের নাম অথবা ইমেইল দিয়ে খুঁজুন..."
            className="w-full rounded-2xl border border-emerald-100 bg-white py-4 pl-12 pr-4 shadow-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-emerald-600" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="rounded-2xl border border-emerald-100 bg-white p-10 text-center">
            <Users className="mx-auto mb-3 text-gray-300" size={42} />
            <h2 className="font-bold text-gray-700">
              কোনো সদস্য পাওয়া যায়নি
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              অন্য নাম দিয়ে আবার সার্চ করুন।
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredUsers.map((member) => (
              <div
                key={member._id}
                className="group rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-emerald-800 text-xl font-bold text-white shadow-md">
                    {(member.name || "U").charAt(0).toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-gray-800">
                      {member.name || "Unknown User"}
                    </h3>

                    <span
                      className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        member.role === "admin"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {member.role === "admin" ? (
                        <ShieldCheck size={13} />
                      ) : (
                        <UserRound size={13} />
                      )}

                      {member.role === "admin" ? "Admin" : "Member"}
                    </span>
                  </div>
                </div>

                {member.email && (
                  <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4 text-sm text-gray-500">
                    <Mail size={16} className="shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </div>
                )}

                {member.createdAt && (
                  <p className="mt-3 text-xs text-gray-400">
                    Joined:{" "}
                    {new Date(member.createdAt).toLocaleDateString("bn-BD")}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
