const express = require("express");
const Medicine = require("../models/Medicine");
const auth = require("../middleware/auth");
const Dose = require("../models/Dose");
const router = express.Router();

// Every route below requires a valid token
router.use(auth);

// Builds a UTC range for one day, e.g. "2026-12-16"
const dayRange = (dateStr) => {
  const start = new Date(`${dateStr}T00:00:00.000Z`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { $gte: start, $lt: end };
};

// GET /api/medicines?date=YYYY-MM-DD
router.get("/", async (req, res) => {
  try {
    const filter = { user: req.userId };
    if (req.query.date) filter.date = dayRange(req.query.date);
    const medicines = await Medicine.find(filter).sort({ date: 1, time: 1 });
    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/medicines/:id
router.get("/:id", async (req, res) => {
  try {
    const medicine = await Medicine.findOne({ _id: req.params.id, user: req.userId });
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json(medicine);
  } catch (err) {
    res.status(400).json({ message: "Invalid medicine id" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { medicineName, dosage, frequency, date, time, notes } = req.body;
    const medicine = await Medicine.create({
      medicineName, dosage, frequency, date, time, notes, user: req.userId,
    });
    res.status(201).json(medicine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/medicines/:id
router.put("/:id", async (req, res) => {
  try {
    // Ignore user and _id from the body so the owner can't be changed
    const { user, _id, ...updates } = req.body;
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json(medicine);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH /api/medicines/:id/taken
// PATCH /api/medicines/:id/taken
router.patch("/:id/taken", async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { status: "Taken" },
      { new: true }
    );
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });

    // Keep dose history in sync
    await Dose.updateMany({ medicine: medicine._id, user: req.userId }, { status: "Taken" });
    res.json(medicine);
  } catch (err) {
    res.status(400).json({ message: "Invalid medicine id" });
  }
});

// DELETE /api/medicines/:id
router.delete("/:id", async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json({ message: "Medicine deleted" });
  } catch (err) {
    res.status(400).json({ message: "Invalid medicine id" });
  }
});

module.exports = router;