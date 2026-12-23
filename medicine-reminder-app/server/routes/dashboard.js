const express = require("express");
const Dose = require("../models/Dose");
const auth = require("../middleware/auth");
const dayRange = require("../utils/dateRange");
const { ensureDoses } = require("../utils/doses");

const router = express.Router();
router.use(auth);

// GET /api/dashboard?date=YYYY-MM-DD
router.get("/", async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: "date is required (YYYY-MM-DD)" });

    await ensureDoses(req.userId, date);
    const doses = await Dose.find({ user: req.userId, date: dayRange(date) }).sort({ time: 1 });

    const counts = { total: doses.length, taken: 0, pending: 0, missed: 0 };
    doses.forEach((d) => {
      if (d.status === "Taken") counts.taken++;
      else if (d.status === "Missed") counts.missed++;
      else counts.pending++;
    });

    // Server's local time as HH:MM, compared with dose times
    const nowTime = new Date().toTimeString().slice(0, 5);
    const nextReminder = doses.find((d) => d.status === "Pending" && d.time >= nowTime) || null;

    res.json({ ...counts, nextReminder });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;