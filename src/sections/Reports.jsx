import { useState, useEffect } from "react";
import { formatTime12 } from "../utils/time";
import {
  FileText,
  CheckCircle,
  Clock,
  XCircle,
  TrendingUp,
  CalendarDays
} from "lucide-react";

function Reports() {
  const getToday = () => {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000)
      .toISOString().split("T")[0];
  };

  const [selectedDate, setSelectedDate] = useState(getToday());
  const [medicines, setMedicines] = useState([]);
  const [history, setHistory] = useState({});

  useEffect(() => {
    const loadData = () => {
      try {
        setMedicines(JSON.parse(localStorage.getItem("medicines")) || []);
        setHistory(JSON.parse(localStorage.getItem("doseHistory")) || {});
      } catch {
        setMedicines([]);
        setHistory({});
      }
    };

    loadData();
    window.addEventListener("storage", loadData);
    return () => window.removeEventListener("storage", loadData);
  }, []);

  const selectedHistory = history[selectedDate] || {};
  const getStatus = (medicine) => selectedHistory[medicine.id] || "Pending";

  const taken = medicines.filter(m => getStatus(m) === "Taken").length;
  const missed = medicines.filter(m => getStatus(m) === "Missed").length;
  const pending = medicines.length - taken - missed;
  const percentage = medicines.length
    ? Math.round((taken / medicines.length) * 100)
    : 0;

  const weeklyData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const offset = date.getTimezoneOffset();
    const key = new Date(date.getTime() - offset * 60000)
      .toISOString().split("T")[0];

    const dayHistory = history[key] || {};
    const dayTaken = medicines.filter(
      m => dayHistory[m.id] === "Taken"
    ).length;

    return {
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      percentage: medicines.length
        ? Math.round((dayTaken / medicines.length) * 100)
        : 0
    };
  });

  return (
    <div className="reports-section">

      <div className="reports-topbar">
        <div>
          <h2>Reports</h2>
          <p>Overview of your medicine activity and progress.</p>
        </div>

        <div className="reports-date-picker">
          <CalendarDays size={17} />
          <input
            type="date"
            value={selectedDate}
            max={getToday()}
            onChange={e => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      <div className="report-summary-grid">
        <div className="report-card">
          <div className="report-card-icon blue"><FileText size={21} /></div>
          <p>Total Medicines</p>
          <h2>{medicines.length}</h2>
        </div>

        <div className="report-card">
          <div className="report-card-icon green"><CheckCircle size={21} /></div>
          <p>Taken</p>
          <h2>{taken}</h2>
        </div>

        <div className="report-card">
          <div className="report-card-icon orange"><Clock size={21} /></div>
          <p>Pending</p>
          <h2>{pending}</h2>
        </div>

        <div className="report-card">
          <div className="report-card-icon red"><XCircle size={21} /></div>
          <p>Missed</p>
          <h2>{missed}</h2>
        </div>
      </div>

      <div className="report-progress-card">
        <div className="report-progress-heading">
          <div>
            <h3>Daily Completion</h3>
            <p>Progress for the selected date.</p>
          </div>
          <h2>{percentage}%</h2>
        </div>

        <div className="report-progress-track">
          <div className="report-progress-fill" style={{ width: `${percentage}%` }} />
        </div>
      </div>

      <div className="weekly-report-card">
        <div className="weekly-report-heading">
          <div>
            <h3>Weekly Activity</h3>
            <p>Medicine completion over the last seven days.</p>
          </div>
          <TrendingUp size={22} />
        </div>

        <div className="weekly-chart">
          {weeklyData.map((day, index) => (
            <div className="weekly-chart-item" key={index}>
              <div className="weekly-bar-area">
                <div
                  className="weekly-bar"
                  style={{ height: `${Math.max(day.percentage, 3)}%` }}
                  title={`${day.percentage}%`}
                />
              </div>
              <span>{day.label}</span>
              <small>{day.percentage}%</small>
            </div>
          ))}
        </div>
      </div>

      <div className="report-history-card">
        <div className="report-history-heading">
          <h3>Medicine History</h3>
          <span>{selectedDate}</span>
        </div>

        {medicines.length === 0 ? (
          <div className="empty-state">
            <FileText size={35} />
            <h3>No medicines available</h3>
            <p>Add medicines to view your reports.</p>
          </div>
        ) : (
          medicines.map(medicine => {
            const status = getStatus(medicine);
            return (
              <div className="report-history-item" key={medicine.id}>
                <div>
                  <h4>{medicine.name}</h4>
                  <p>{medicine.dosage} · {medicine.time}</p>
                </div>
                <span className={`report-status ${status.toLowerCase()}`}>
                  {status}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Reports;