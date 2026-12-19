
import { useState, useEffect } from "react";
import { formatTime12 } from "../utils/time";
import TimeInput from "../Components/TimeInput";
import {
  Search,
  Plus,
  Pill,
  Clock,
  Edit,
  Trash2,
  X
} from "lucide-react";

function Medicines({ addMedicineRequest = 0 }) {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [medicines, setMedicines] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("medicines")) || [];
    } catch {
      return [];
    }
  });

  const [formData, setFormData] = useState({
    name: "",
    dosage: "",
    frequency: "Once daily",
    time: ""
  });

  useEffect(() => {
    localStorage.setItem("medicines", JSON.stringify(medicines));
  }, [medicines]);

  const filteredMedicines = medicines.filter((medicine) =>
    medicine.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      name: "",
      dosage: "",
      frequency: "Once daily",
      time: ""
    });
    setShowForm(true);
  };

  useEffect(() => {
    if (addMedicineRequest > 0) {
      openAddForm();
    }
  }, [addMedicineRequest]);

  const openEditForm = (medicine) => {
    setEditingId(medicine.id);
    setFormData({
      name: medicine.name,
      dosage: medicine.dosage,
      frequency: medicine.frequency,
      time: medicine.time
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      name: "",
      dosage: "",
      frequency: "Once daily",
      time: ""
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingId !== null) {
      setMedicines((previous) =>
        previous.map((medicine) =>
          medicine.id === editingId
            ? { ...medicine, ...formData }
            : medicine
        )
      );
    } else {
      setMedicines((previous) => [
        ...previous,
        {
          id: Date.now(),
          ...formData
        }
      ]);
    }

    closeForm();
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this medicine?")) {
      setMedicines((previous) =>
        previous.filter((medicine) => medicine.id !== id)
      );
    }
  };

  return (
    <div className="medicines-section">
      <div className="medicines-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search medicines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button className="primary-button" onClick={openAddForm}>
          <Plus size={18} />
          Add Medicine
        </button>
      </div>

      <div className="medicines-list">
        <div className="medicines-list-header">
          <h2>All Medicines</h2>
          <span>{medicines.length} medicines</span>
        </div>

        {filteredMedicines.length === 0 ? (
          <div className="empty-state">
            <Pill size={35} />
            <h3>No medicines added yet</h3>
            <p>Add your first medicine to start tracking your schedule.</p>
            <button className="primary-button" onClick={openAddForm}>
              <Plus size={18} />
              Add Your First Medicine
            </button>
          </div>
        ) : (
          filteredMedicines.map((medicine) => (
            <div className="medicine-item" key={medicine.id}>
              <div className="medicine-info">
                <div className="medicine-icon">
                  <Pill size={21} />
                </div>
                <div>
                  <h3>{medicine.name}</h3>
                  <p>{medicine.dosage}</p>
                </div>
              </div>

              <div className="medicine-frequency">
                <span>Frequency</span>
                <p>{medicine.frequency}</p>
              </div>

              <div className="medicine-time">
                <Clock size={16} />
                <span>{medicine.time}</span>
              </div>

              <div className="medicine-actions">
                <button
                  className="icon-button"
                  title="Edit"
                  onClick={() => openEditForm(medicine)}
                >
                  <Edit size={17} />
                </button>

                <button
                  className="icon-button delete-button"
                  title="Delete"
                  onClick={() => handleDelete(medicine.id)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="medicine-modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editingId !== null ? "Edit Medicine" : "Add Medicine"}
                </h2>
                <p>Enter your medicine details below.</p>
              </div>

              <button className="modal-close" onClick={closeForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-field">
                <label>Medicine Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter medicine name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="modal-field">
                <label>Dosage</label>
                <input
                  type="text"
                  name="dosage"
                  placeholder="Enter prescribed dosage"
                  value={formData.dosage}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="modal-field">
                <label>Frequency</label>
                <select
                  name="frequency"
                  value={formData.frequency}
                  onChange={handleChange}
                >
                  <option>Once daily</option>
                  <option>Twice daily</option>
                  <option>Three times daily</option>
                  <option>As prescribed</option>
                </select>
              </div>

              <div className="modal-field">
                <label>Reminder Time</label>
                <TimeInput
  value={formData.time}
  onChange={(time) => setFormData({ ...formData, time })}
/>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  {editingId !== null ? "Update Medicine" : "Save Medicine"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Medicines;
