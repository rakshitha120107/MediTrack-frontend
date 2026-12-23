const express = require("express");
const Medicine = require("../models/Medicine");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth);

// GET /api/reminders
router.get("/", async (req, res) => {
  try {
    const medicines = await Medicine.find({ user: req.userId }).sort({ time: 1 });
    res.json(
      medicines.map((m) => ({
        medicineId: m._id,
        medicineName: m.medicineName,
        time: m.time,
        date: m.date,
        enabled: m.reminderEnabled,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/reminders/:medicineId   body: { enabled: true | false }
router.patch("/:medicineId", async (req, res) => {
  try {
    const { enabled } = req.body;
    if (typeof enabled !== "boolean")
      return res.status(400).json({ message: "enabled must be true or false" });

    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.medicineId, user: req.userId },
      { reminderEnabled: enabled },
      { new: true }
    );
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json({ medicineId: medicine._id, enabled: medicine.reminderEnabled });
  } catch (err) {
    res.status(400).json({ message: "Invalid medicine id" });
  }
});

module.exports = router;