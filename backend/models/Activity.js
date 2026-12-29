const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
  type: { type: String, enum: ["url", "email", "quiz"], required: true },
  inputPreview: { type: String, default: "" },
  verdict: { type: String, default: "" },
  score: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Activity", activitySchema);
