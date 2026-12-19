const WINDOW_MIN = 30;

export const todayStr = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const to24Hour = (hour, minute, period) => {
  let h = Number(hour) % 12;
  if (period === "PM") h += 12;
  return `${String(h).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};

export const from24Hour = (time) => {
  const [h, m] = time.split(":").map(Number);
  return {
    hour: String(h % 12 === 0 ? 12 : h % 12),
    minute: String(m).padStart(2, "0"),
    period: h >= 12 ? "PM" : "AM",
  };
};

export const formatTime12 = (time) => {
  const { hour, minute, period } = from24Hour(time);
  return `${hour}:${minute} ${period}`;
};

export const getReminderStatus = (status, time, dateStr, now = new Date()) => {
  if (status === "Taken") return "Taken";
  if (status === "Missed") return "Missed";

  const scheduled = new Date(`${dateStr}T${time}:00`);
  const diffMin = (now - scheduled) / 60000;

  if (diffMin < 0) return "Upcoming";
  if (diffMin <= WINDOW_MIN) return "Due Now";
  return "Missed";
};