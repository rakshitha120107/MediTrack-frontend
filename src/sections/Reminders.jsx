
import { useState, useEffect } from "react";
import {
  Bell,
  Pill,
  Clock,
  BellRing,
  BellOff
} from "lucide-react";

function Reminders() {
  const [medicines, setMedicines] = useState([]);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    try {
      setMedicines(JSON.parse(localStorage.getItem("medicines")) || []);
      setSettings(JSON.parse(localStorage.getItem("reminderSettings")) || {});
    } catch {
      setMedicines([]);
      setSettings({});
    }
  }, []);

  const toggleReminder = (id) => {
    setSettings((previous) => {
      const updated = {
        ...previous,
        [id]: previous[id] === false ? true : false
      };

      localStorage.setItem("reminderSettings", JSON.stringify(updated));
      return updated;
    });
  };

  const activeCount = medicines.filter(
    (medicine) => settings[medicine.id] !== false
  ).length;

  const disabledCount = medicines.length - activeCount;

  return (
    <div className="reminders-section">

      <div className="reminders-intro">
        <div>
          <h2>Medicine Reminders</h2>
          <p>Manage your scheduled medicine reminder preferences.</p>
        </div>
        <div className="reminders-icon">
          <BellRing size={23} />
        </div>
      </div>

      <div className="reminder-summary-grid">
        <div className="reminder-summary-card">
          <div className="reminder-summary-icon blue">
            <Bell size={21} />
          </div>
          <p>Total Reminders</p>
          <h2>{medicines.length}</h2>
        </div>

        <div className="reminder-summary-card">
          <div className="reminder-summary-icon green">
            <BellRing size={21} />
          </div>
          <p>Active</p>
          <h2>{activeCount}</h2>
        </div>

        <div className="reminder-summary-card">
          <div className="reminder-summary-icon red">
            <BellOff size={21} />
          </div>
          <p>Disabled</p>
          <h2>{disabledCount}</h2>
        </div>
      </div>

      <div className="reminders-list-card">
        <div className="reminders-list-heading">
          <div>
            <h3>Scheduled Reminders</h3>
            <p>Turn individual reminder preferences on or off.</p>
          </div>
          <span>{medicines.length} Medicines</span>
        </div>

        {medicines.length === 0 ? (
          <div className="empty-state">
            <Bell size={35} />
            <h3>No reminders available</h3>
            <p>Add a medicine to manage its reminder preference.</p>
          </div>
        ) : (
          <div className="reminders-list">
            {medicines.map((medicine) => {
              const isActive = settings[medicine.id] !== false;

              return (
                <div className="reminder-item" key={medicine.id}>
                  <div className="reminder-medicine-icon">
                    <Pill size={21} />
                  </div>

                  <div className="reminder-medicine-info">
                    <h3>{medicine.name}</h3>
                    <p>{medicine.dosage} · {medicine.frequency}</p>
                  </div>

                  <div className="reminder-time">
                    <Clock size={16} />
                    {medicine.time}
                  </div>

                  <div className="reminder-control">
                    <span className={isActive ? "active-label" : "disabled-label"}>
                      {isActive ? "Active" : "Disabled"}
                    </span>

                    <button
                      className={`reminder-toggle ${isActive ? "on" : "off"}`}
                      onClick={() => toggleReminder(medicine.id)}
                      aria-label={`Turn reminder ${isActive ? "off" : "on"}`}
                    >
                      <span />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="reminder-note">
        <Bell size={18} />
        <p>
          These switches save your reminder preferences locally.
          Actual device notifications will require backend and notification integration.
        </p>
      </div>

    </div>
  );
}

export default Reminders;
