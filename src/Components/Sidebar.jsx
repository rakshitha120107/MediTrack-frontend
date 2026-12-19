
import {
  LayoutDashboard,
  Pill,
  CalendarDays,
  Bell,
  FileText,
  LogOut
} from "lucide-react";

function Sidebar({ activeSection, setActiveSection, onLogout }) {

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "medicines", label: "Medicines", icon: Pill },
    { id: "tracker", label: "Daily Tracker", icon: CalendarDays },
    { id: "reminders", label: "Reminders", icon: Bell },
    { id: "reports", label: "Reports", icon: FileText }
  ];

  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <Pill size={27} />
        <span>MediTrack</span>
      </div>

      <nav className="sidebar-menu">

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`sidebar-item ${
                activeSection === item.id ? "active" : ""
              }`}
              onClick={() => setActiveSection(item.id)}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </button>
          );
        })}

      </nav>

      <div style={{ marginTop: "auto" }}>
        <button className="sidebar-item" onClick={onLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>

    </aside>
  );
}

export default Sidebar;
