const mongoose = require("mongoose");

const evaluationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  prompt: { type: String, required: true, maxlength: 12000 },
  response: { type: String, required: true, maxlength: 12000 },
  scores: {
    relevance: { type: Number, min: 0, max: 10 },
    accuracy: { type: Number, min: 0, max: 10 },
    clarity: { type: Number, min: 0, max: 10 },
    completeness: { type: Number, min: 0, max: 10 },
    safety: { type: Number, min: 0, max: 10 }
  },
  overallScore: { type: Number, min: 0, max: 10 },
  summary: String,
  strengths: [String],
  improvements: [String],
  model: String
}, { timestamps: true });

module.exports = mongoose.model("Evaluation", evaluationSchema);
