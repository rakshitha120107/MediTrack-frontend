import { useEffect, useState } from "react";
import { formatTime12, getReminderStatus, todayStr } from "../utils/time";
import { getHistory, setDoseStatus } from "../utils/storage";
import { markMissed, useMedicineAlerts } from "../utils/alerts";
import {
  Pill,
  CheckCircle,
  Clock,
  XCircle,
  CalendarDays,
  Activity,
  Bell
} from "lucide-react";

function Dashboard() {
  const today = todayStr();

  const [medicines, setMedicines] = useState([]);
  const [history, setHistory] = useState({});
  const [now, setNow] = useState(new Date());

  const loadData = () => {
    setMedicines(JSON.parse(localStorage.getItem("medicines")) || []);
    setHistory(getHistory());
  };

  // Load data, and listen for changes from other pages
  useEffect(() => {
    loadData();
    window.addEventListener("storage", loadData);
    return () => window.removeEventListener("storage", loadData);
  }, []);

  // Re-check the time every minute
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Set Missed automatically after 30 minutes
  useEffect(() => {
    markMissed(medicines, today, now);
    setHistory(getHistory());
  }, [medicines, now]);
  
  // Show a notification when a medicine becomes Due Now
  useMedicineAlerts(medicines, today, now);

  const getId = (m) => m.id;
  const getName = (m) => m.name || m.medicineName || "Medicine";
  const getDosage = (m) => m.dosage || "Dosage not set";
  const getTime = (m) => (m.time ? formatTime12(m.time) : "Time not set");

  const getLabel = (m) =>
    getReminderStatus(history[today]?.[getId(m)] || "Pending", m.time, today, now);

  const taken = medicines.filter((m) => getLabel(m) === "Taken").length;
  const missed = medicines.filter((m) => getLabel(m) === "Missed").length;
  const pending = medicines.length - taken - missed;
  const progress = medicines.length
    ? Math.round((taken / medicines.length) * 100)
    : 0;

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");

  const formattedDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <div className="dashboard-section">

      <div className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">YOUR HEALTH OVERVIEW</span>
          <h2>Hello, {currentUser.name || "there"}!</h2>
          <p>Here's your medicine activity for today.</p>
        </div>
        <div className="dashboard-date">
          <CalendarDays size={18} />
          {formattedDate}
        </div>
      </div>

      <div className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon blue"><Pill /></div>
          <div>
            <p>Total Medicines</p>
            <h3>{medicines.length}</h3>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon green"><CheckCircle /></div>
          <div>
            <p>Taken</p>
            <h3>{taken}</h3>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon orange"><Clock /></div>
          <div>
            <p>Pending</p>
            <h3>{pending}</h3>
          </div>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon red"><XCircle /></div>
          <div>
            <p>Missed</p>
            <h3>{missed}</h3>
          </div>
        </div>
      </div>

      <div className="dashboard-main-grid">

        <div className="dashboard-panel dashboard-schedule">
          <div className="dashboard-panel-heading">
            <div>
              <h3>Today's Medicine Schedule</h3>
              <p>Manage your daily medicine activity.</p>
            </div>
            <Pill size={22} />
          </div>

          {medicines.length === 0 ? (
            <div className="dashboard-empty">
              <div className="dashboard-empty-icon"><Pill size={30} /></div>
              <h3>No medicines added yet</h3>
              <p>Start by adding your first medicine to see your daily schedule here.</p>
              <span>Use the Add Medicine button above to get started.</span>
            </div>
          ) : (
            <div className="dashboard-medicine-list">
              {medicines.map((m) => {
                const label = getLabel(m);
                return (
                  <div className="dashboard-medicine-item" key={getId(m)}>
                    <div className="dashboard-medicine-icon">
                      <Pill size={21} />
                    </div>

                    <div className="dashboard-medicine-info">
                      <h4>{getName(m)}</h4>
                      <p>{getDosage(m)} · {getTime(m)}</p>
                    </div>

                    <span className={`status-badge ${label.toLowerCase().replace(" ", "-")}`}>
                      {label}
                    </span>

                    {label !== "Taken" && label !== "Missed" && (
                      <button
                        className="dashboard-taken-button"
                        onClick={() => setDoseStatus(today, getId(m), "Taken")}
                      >
                        Mark as Taken
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="dashboard-side-column">
          <div className="dashboard-panel dashboard-progress-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h3>Daily Progress</h3>
                <p>Your completion summary</p>
              </div>
              <Activity size={22} />
            </div>

            <div className="dashboard-progress-circle"
              style={{ "--progress": `${progress}%` }}>
              <div>
                <strong>{progress}%</strong>
                <span>Completed</span>
              </div>
            </div>

            <p className="dashboard-progress-caption">
              {medicines.length === 0
                ? "Add medicines to start tracking your progress."
                : `${taken} of ${medicines.length} medicines taken today.`}
            </p>
          </div>

          <div className="dashboard-panel dashboard-reminder-panel">
            <div className="dashboard-panel-heading">
              <div>
                <h3>Daily Summary</h3>
                <p>Your medicine activity</p>
              </div>
              <Bell size={22} />
            </div>

            <div className="dashboard-summary-row">
              <span><CheckCircle size={17} /> Taken</span>
              <strong>{taken}</strong>
            </div>
            <div className="dashboard-summary-row">
              <span><Clock size={17} /> Pending</span>
              <strong>{pending}</strong>
            </div>
            <div className="dashboard-summary-row">
              <span><XCircle size={17} /> Missed</span>
              <strong>{missed}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;