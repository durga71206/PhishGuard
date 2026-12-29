require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const scanRoutes = require("./routes/scanRoutes");

const app = express();
app.use(cors());
app.use(express.json({ limit: "200kb" }));

app.get("/", (_req, res) => res.send("Phishing Awareness Platform API is running."));
app.use("/api/scan", scanRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));

if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log("MongoDB unavailable; scans still work without history:", err.message));
}
