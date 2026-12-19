import { useEffect, useState } from "react";
import { formatTime12, getReminderStatus, todayStr } from "../utils/time";
import { getHistory, setDoseStatus } from "../utils/storage";
import {
  CalendarDays,
  CheckCircle,
  Clock,
  XCircle,
  Pill,
  Activity
} from "lucide-react";

function DailyTracker() {
  const [selectedDate, setSelectedDate] = useState(todayStr());
  const [medicines, setMedicines] = useState([]);
  const [history, setHistory] = useState({});

  const loadData = () => {
    setMedicines(JSON.parse(localStorage.getItem("medicines")) || []);
    setHistory(getHistory());
  };

  useEffect(() => {
    loadData();
    window.addEventListener("storage", loadData);
    return () => window.removeEventListener("storage", loadData);
  }, []);

  const getId = (m) => m.id;
  const getName = (m) => m.name || m.medicineName || "Medicine";
  const getTime = (m) => (m.time ? formatTime12(m.time) : "Time not set");

  // Label: Taken, Missed (automatic only), Due Now, or Upcoming
  const getLabel = (m) =>
    getReminderStatus(history[selectedDate]?.[getId(m)] || "Pending", m.time, selectedDate);

  const taken = medicines.filter((m) => getLabel(m) === "Taken").length;
  const missed = medicines.filter((m) => getLabel(m) === "Missed").length;
  const pending = medicines.length - taken - missed;
  const progress = medicines.length
    ? Math.round((taken / medicines.length) * 100)
    : 0;

  const formattedDate = new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <div className="tracker-page">

      <div className="tracker-heading">
        <div>
          <h2>Daily Tracker</h2>
          <p>Monitor your daily medicine activity.</p>
        </div>

        <div className="tracker-date-box">
          <CalendarDays size={18} />
          <input
            type="date"
            value={selectedDate}
            max={todayStr()}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      <div className="tracker-selected-date">{formattedDate}</div>

      <div className="tracker-stats-grid">
        <div className="tracker-stat-card">
          <div className="tracker-stat-icon blue"><Pill size={21} /></div>
          <div>
            <p>Total Medicines</p>
            <h3>{medicines.length}</h3>
          </div>
        </div>

        <div className="tracker-stat-card">
          <div className="tracker-stat-icon green"><CheckCircle size={21} /></div>
          <div>
            <p>Taken</p>
            <h3>{taken}</h3>
          </div>
        </div>

        <div className="tracker-stat-card">
          <div className="tracker-stat-icon orange"><Clock size={21} /></div>
          <div>
            <p>Pending</p>
            <h3>{pending}</h3>
          </div>
        </div>

        <div className="tracker-stat-card">
          <div className="tracker-stat-icon red"><XCircle size={21} /></div>
          <div>
            <p>Missed</p>
            <h3>{missed}</h3>
          </div>
        </div>
      </div>

      <div className="tracker-progress-card">
        <div className="tracker-progress-heading">
          <div>
            <h3>Daily Progress</h3>
            <p>Medicine completion for the selected date</p>
          </div>
          <Activity size={22} />
        </div>

        <div className="tracker-progress-bar">
          <div style={{ width: `${progress}%` }} />
        </div>

        <div className="tracker-progress-footer">
          <span>{taken} of {medicines.length} completed</span>
          <strong>{progress}%</strong>
        </div>
      </div>

      <div className="tracker-schedule-card">
        <div className="tracker-schedule-heading">
          <div>
            <h3>Medicine Schedule</h3>
            <p>Mark medicines as taken. Missed is set automatically after 30 minutes.</p>
          </div>
          <Pill size={22} />
        </div>

        {medicines.length === 0 ? (
          <div className="tracker-empty">
            <Pill size={32} />
            <h3>No medicines available</h3>
            <p>Add medicines to see your daily schedule here.</p>
          </div>
        ) : (
          <div className="tracker-medicine-list">
            {medicines.map((m) => {
              const label = getLabel(m);
              return (
                <div className="tracker-medicine-row" key={getId(m)}>
                  <div className="tracker-medicine-details">
                    <div className="tracker-medicine-icon"><Pill size={20} /></div>
                    <div>
                      <h4>{getName(m)}</h4>
                      <p>{m.dosage || "Dosage not set"} · {getTime(m)}</p>
                    </div>
                  </div>

                  <span className={`status-badge ${label.toLowerCase().replace(" ", "-")}`}>
                    {label}
                  </span>

                  {label !== "Taken" && label !== "Missed" && (
                    <button
                      className="dashboard-taken-button"
                      onClick={() => setDoseStatus(selectedDate, getId(m), "Taken")}
                    >
                      Mark as Taken
                    </button>
                  )}

                  {label === "Missed" && (
                    <button
                      className="dashboard-taken-button"
                      onClick={() => setDoseStatus(selectedDate, getId(m), "Taken")}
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

    </div>
  );
}

export default DailyTracker;