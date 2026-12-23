const mongoose = require("mongoose");

const doseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    medicine: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine" },
    medicineName: { type: String, required: true },
    dosage: { type: String, required: true },
    notes: { type: String, default: "" },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    status: { type: String, enum: ["Pending", "Taken", "Missed"], default: "Pending" },
  },
  { timestamps: true }
);

doseSchema.index({ user: 1, medicine: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Dose", doseSchema);