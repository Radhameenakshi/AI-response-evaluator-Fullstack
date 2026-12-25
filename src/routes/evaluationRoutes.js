const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const auth = require("../middleware/auth");
const Evaluation = require("../models/Evaluation");
const evaluateResponse = require("../services/aiEvaluator");

const evaluationLimiter = rateLimit({ windowMs: 60 * 1000, limit: 10 });

router.post("/", auth, evaluationLimiter, async (req, res, next) => {
  try {
    const { prompt, response } = req.body;
    if (!prompt?.trim() || !response?.trim()) {
      return res.status(400).json({ message: "Both prompt and AI response are required." });
    }
    if (prompt.length > 12000 || response.length > 12000) {
      return res.status(400).json({ message: "Prompt and response must each be under 12,000 characters." });
    }

    const result = await evaluateResponse(prompt.trim(), response.trim());
    const evaluation = await Evaluation.create({
      user: req.user.id,
      prompt: prompt.trim(),
      response: response.trim(),
      ...result
    });
    res.status(201).json(evaluation);
  } catch (error) { next(error); }
});

router.get("/", auth, async (req, res, next) => {
  try {
    const evaluations = await Evaluation.find({ user: req.user.id })
      .select("-prompt -response")
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(evaluations);
  } catch (error) { next(error); }
});

router.get("/:id", auth, async (req, res, next) => {
  try {
    const evaluation = await Evaluation.findOne({ _id: req.params.id, user: req.user.id });
    if (!evaluation) return res.status(404).json({ message: "Evaluation not found." });
    res.json(evaluation);
  } catch (error) { next(error); }
});

router.delete("/:id", auth, async (req, res, next) => {
  try {
    const deleted = await Evaluation.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!deleted) return res.status(404).json({ message: "Evaluation not found." });
    res.json({ message: "Evaluation deleted." });
  } catch (error) { next(error); }
});

module.exports = router;
