const express = require("express");
const router = express.Router();
const Activity = require("../models/Activity");
const { analyzeUrl, analyzeEmail } = require("../utils/analyzer");

async function saveActivity(type, input, result) {
  try {
    if (process.env.MONGO_URI) {
      await Activity.create({
        type,
        inputPreview: String(input).slice(0, 100),
        verdict: result.verdict,
        score: result.score
      });
    }
  } catch (error) {
    console.error("Activity save failed:", error.message);
  }
}

router.post("/url", async (req, res) => {
  const { url } = req.body;
  if (!url || typeof url !== "string") return res.status(400).json({ message: "Please enter a URL." });
  const result = analyzeUrl(url);
  await saveActivity("url", url, result);
  res.json(result);
});

router.post("/email", async (req, res) => {
  const { emailText } = req.body;
  if (!emailText || typeof emailText !== "string") return res.status(400).json({ message: "Please paste email text." });
  const result = analyzeEmail(emailText);
  await saveActivity("email", emailText, result);
  res.json(result);
});

router.post("/quiz", async (req, res) => {
  const { score } = req.body;
  if (!Number.isInteger(score) || score < 0 || score > 10) return res.status(400).json({ message: "Score must be between 0 and 10." });
  await saveActivity("quiz", "Awareness quiz", { verdict: score >= 8 ? "Excellent" : score >= 5 ? "Good effort" : "Needs practice", score: score * 10 });
  res.json({ message: "Quiz result received.", score, total: 10 });
});

router.get("/history", async (_req, res) => {
  try {
    if (!process.env.MONGO_URI) return res.json({ history: [], note: "MongoDB is not configured." });
    const history = await Activity.find().sort({ createdAt: -1 }).limit(20).lean();
    res.json({ history });
  } catch {
    res.status(500).json({ message: "Could not load history." });
  }
});

module.exports = router;
