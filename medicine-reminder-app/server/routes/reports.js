const express = require("express");
const Dose = require("../models/Dose");
const auth = require("../middleware/auth");
const { ensureDoses } = require("../utils/doses");

const router = express.Router();
router.use(auth);

const DAY = 24 * 60 * 60 * 1000;

// GET /api/reports?from=YYYY-MM-DD&to=YYYY-MM-DD&status=Taken
router.get("/", async (req, res) => {
  try {
    const { from, to, status } = req.query;
    const filter = { user: req.userId };

    if (from && to) {
      const start = new Date(`${from}T00:00:00.000Z`).getTime();
      const end = new Date(`${to}T00:00:00.000Z`).getTime();

      // Create dose records for each day in the range
      for (let t = start; t <= end; t += DAY) {
        await ensureDoses(req.userId, new Date(t).toISOString().slice(0, 10));
      }
      filter.date = { $gte: new Date(start), $lt: new Date(end + DAY) };
    }
    if (status) filter.status = status;

    const doses = await Dose.find(filter).sort({ date: 1, time: 1 });
    res.json(doses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;