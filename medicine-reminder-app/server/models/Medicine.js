const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    medicineName: { type: String, required: [true, "Medicine name is required"], trim: true },
    dosage: { type: String, required: [true, "Dosage is required"], trim: true },
    frequency: { type: String, default: "Once daily" },
    date: { type: Date, required: [true, "Date is required"] },
    time: {
      type: String,
      required: [true, "Time is required"],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be HH:MM (24-hour)"],
    },
    notes: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["Pending", "Taken"], default: "Pending" },
        reminderEnabled: { type: Boolean, default: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Medicine", medicineSchema);