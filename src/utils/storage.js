export const getHistory = () =>
  JSON.parse(localStorage.getItem("doseHistory")) || {};

const save = (history) => {
  localStorage.setItem("doseHistory", JSON.stringify(history));
  window.dispatchEvent(new Event("storage"));
};

// Manual changes: only Pending or Taken. Missed can never be set by hand.
export const setDoseStatus = (dateStr, medicineId, status) => {
  if (status === "Missed") return;

  const history = getHistory();
  const day = history[dateStr] || {};

  // Missed can become Taken, but never Pending
  if (day[medicineId] === "Missed" && status === "Pending") return;

  history[dateStr] = { ...day, [medicineId]: status };
  save(history);
};

// Automatic only: used when 30 minutes have passed
export const setAutoMissed = (dateStr, medicineId) => {
  const history = getHistory();
  const day = history[dateStr] || {};

  // Only a Pending dose (or one with no status yet) becomes Missed
  if (day[medicineId] && day[medicineId] !== "Pending") return;

  history[dateStr] = { ...day, [medicineId]: "Missed" };
  save(history);
};
export const startSession = (user, token) => {
  const previous = JSON.parse(localStorage.getItem("currentUser") || "null");

  // A different account starts with empty local data
  if (!previous || previous.email !== user.email) {
    localStorage.removeItem("medicines");
    localStorage.removeItem("doseHistory");
    localStorage.removeItem("reminderSettings");
  }

  localStorage.setItem("token", token);
  localStorage.setItem("currentUser", JSON.stringify(user));
};

export const endSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("currentUser");
};