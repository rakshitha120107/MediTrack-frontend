import { useEffect, useRef } from "react";
import { getReminderStatus } from "./time";
import { getHistory, setAutoMissed } from "./storage";

const beep = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");

export const showAlert = async (title, body) => {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  new Notification(title, { body });
};

// Marks a dose Missed once it is more than 30 minutes past its time
export const markMissed = (medicines, dateStr, now = new Date()) => {
  const day = getHistory()[dateStr] || {};
  medicines.forEach((m) => {
    if (day[m.id] === "Taken" || day[m.id] === "Missed") return;
    if (getReminderStatus("Pending", m.time, dateStr, now) === "Missed") {
            setAutoMissed(dateStr, m.id);
    }
  });
};

// Rings and notifies once per medicine when it becomes Due Now
export const useMedicineAlerts = (medicines, dateStr, now) => {
  const alerted = useRef(new Set());

  useEffect(() => {
    const day = getHistory()[dateStr] || {};
    medicines.forEach((m) => {
      const label = getReminderStatus(day[m.id] || "Pending", m.time, dateStr, now);
      const key = `${dateStr}-${m.id}`;
      if (label === "Due Now" && !alerted.current.has(key)) {
        alerted.current.add(key);
        beep.play().catch(() => {});
        showAlert("Time to take your medicine", `${m.name} (${m.dosage})`);
      }
    });
  }, [medicines, dateStr, now]);
};