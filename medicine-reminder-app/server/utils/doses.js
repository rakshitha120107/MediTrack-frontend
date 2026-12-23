const Medicine = require("../models/Medicine");
const Dose = require("../models/Dose");
const dayRange = require("./dateRange");

async function ensureDoses(userId, dateStr) {
  const medicines = await Medicine.find({ user: userId, date: dayRange(dateStr) });

  await Promise.all(
    medicines.map((m) =>
      Dose.updateOne(
        { user: userId, medicine: m._id, date: m.date },
        {
          $setOnInsert: {
            medicineName: m.medicineName,
            dosage: m.dosage,
            notes: m.notes,
            time: m.time,
            status: "Pending",
          },
        },
        { upsert: true }
      )
    )
  );
}

module.exports = { ensureDoses };