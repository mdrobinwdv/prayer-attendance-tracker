
import Prayer from "@/models/Prayer";

const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export function isValidMonth(month) {
  if (
    typeof month !== "string" ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)
  ) {
    return false;
  }

  const [year, monthNumber] = month.split("-").map(Number);

  return year >= 2000 && year <= 2100 &&
    monthNumber >= 1 && monthNumber <= 12;
}

export async function getMonthlyAttendance(user, month) {
  const [year, monthNumber] = month.split("-").map(Number);

  const totalDays = new Date(year, monthNumber, 0).getDate();
  const startDate = `${month}-01`;
  const endDate = `${month}-${String(totalDays).padStart(2, "0")}`;

  const records = await Prayer.find({
    userId: user._id,
    date: { $gte: startDate, $lte: endDate },
  }).sort({ date: 1 }).lean();

  const recordMap = new Map(
    records.map((record) => [record.date, record])
  );

  const prayerSummary = {
    fajr: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0,
  };

  const dailyAttendance = [];

  let totalPrayed = 0;
  let attendanceDays = 0;
  let fullPrayerDays = 0;

  for (let day = 1; day <= totalDays; day++) {
    const date = `${month}-${String(day).padStart(2, "0")}`;
    const record = recordMap.get(date);

    const prayers = {};
    let dayTotal = 0;

    for (const prayer of PRAYERS) {
      const prayed = record?.[prayer] === true;
      prayers[prayer] = prayed;

      if (prayed) {
        dayTotal++;
        prayerSummary[prayer]++;
      }
    }

    totalPrayed += dayTotal;

    if (dayTotal > 0) attendanceDays++;
    if (dayTotal === 5) fullPrayerDays++;

    dailyAttendance.push({
      date,
      day,
      prayers,
      totalPrayed: dayTotal,
    });
  }

  const possiblePrayers = totalDays * 5;

  return {
    userId: user._id.toString(),
    userName: user.name,
    month,
    dailyAttendance,
    statistics: {
      totalPrayed,
      attendanceDays,
      fullPrayerDays,
      completionPercentage: Number(
        ((totalPrayed / possiblePrayers) * 100).toFixed(1)
      ),
      prayerSummary,
      totalDays,
    },
  };
}
