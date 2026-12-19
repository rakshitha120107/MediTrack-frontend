
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, UserCircle, LogOut } from "lucide-react";

import Sidebar from "../Components/Sidebar";
import Dashboard from "../sections/Dashboard";
import Medicines from "../sections/Medicines";
import DailyTracker from "../sections/DailyTracker";
import Reminders from "../sections/Reminders";
import Reports from "../sections/Reports";
import { endSession } from "../utils/storage";

import "../styles/app.css";

function MainApp() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("dashboard");
  const [addMedicineRequest, setAddMedicineRequest] = useState(0);

  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "{}"
  );

  const sectionTitles = {
    dashboard: "Dashboard",
    medicines: "Medicines",
    tracker: "Daily Tracker",
    reminders: "Reminders",
    reports: "Reports"
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (confirmLogout) {
            endSession();
      navigate("/login", { replace: true });
    }
  };

  const handleAddMedicine = () => {
    setActiveSection("medicines");
    setAddMedicineRequest((previous) => previous + 1);
  };

  return (
    <div className="app-layout">
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        onLogout={handleLogout}
      />

      <main className="main-content">
        <header className="app-header">
          <div>
            <h1>{sectionTitles[activeSection]}</h1>
            <p>
              Welcome{currentUser.name ? `, ${currentUser.name}` : ""} to your MediTrack workspace.
            </p>
          </div>

          <div className="header-actions">
            <button
              className="primary-button"
              onClick={handleAddMedicine}
            >
              <Plus size={18} />
              Add Medicine
            </button>

            <button
              className="header-logout-button"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Logout
            </button>

            <UserCircle size={30} color="#718096" />
          </div>
        </header>

        {activeSection === "dashboard" && <Dashboard />}

        {activeSection === "medicines" && (
          <Medicines addMedicineRequest={addMedicineRequest} />
        )}

        {activeSection === "tracker" && <DailyTracker />}

        {activeSection === "reminders" && <Reminders />}

        {activeSection === "reports" && <Reports />}
      </main>
    </div>
  );
}

export default MainApp;
