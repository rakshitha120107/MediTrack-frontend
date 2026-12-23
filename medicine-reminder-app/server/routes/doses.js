const express = require("express");
const Dose = require("../models/Dose");
const auth = require("../middleware/auth");
const dayRange = require("../utils/dateRange");
const { ensureDoses } = require("../utils/doses");

const router = express.Router();
router.use(auth);

// GET /api/doses?date=YYYY-MM-DD
router.get("/", async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: "date is required (YYYY-MM-DD)" });

    await ensureDoses(req.userId, date);
    const doses = await Dose.find({ user: req.userId, date: dayRange(date) }).sort({ time: 1 });
    res.json(doses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/doses/:doseId/status   body: { status: "Taken" | "Missed" | "Pending" }
router.patch("/:doseId/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "Taken", "Missed"].includes(status))
      return res.status(400).json({ message: "status must be Pending, Taken or Missed" });

    const dose = await Dose.findOne({ _id: req.params.doseId, user: req.userId });
    if (!dose) return res.status(404).json({ message: "Dose not found" });

    if (dose.status === "Missed" && status === "Pending")
      return res.status(400).json({ message: "A missed dose cannot go back to Pending" });

    dose.status = status;
    await dose.save();
    res.json(dose);
  } catch (err) {
    res.status(400).json({ message: "Invalid dose id" });
  }
});

module.exports = router;