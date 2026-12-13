import mongoose from "mongoose";

const prayerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    date: {
      type: String, // যেমন: "2026-12-10"
      required: true,
    },
    fajr: { type: Boolean, default: false },
    dhuhr: { type: Boolean, default: false },
    asr: { type: Boolean, default: false },
    maghrib: { type: Boolean, default: false },
    isha: { type: Boolean, default: false },
    totalPrayed: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// একজন ইউজারের একই তারিখে যেন একটিই রেকর্ড থাকে
prayerSchema.index({ userId: 1, date: 1 }, { unique: true });

const Prayer = mongoose.models.Prayer || mongoose.model("Prayer", prayerSchema);

export default Prayer;
