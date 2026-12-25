const OpenAI = require("openai");

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    const error = new Error("AI evaluation is not configured. Add OPENAI_API_KEY to your .env file.");
    error.status = 503;
    throw error;
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

async function evaluateResponse(prompt, response) {
  const client = getClient();
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const completion = await client.chat.completions.create({
    model,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You are a rigorous evaluator of AI-generated answers. Assess only the supplied answer against the supplied user prompt. Do not assume unsupported facts. Return valid JSON with this exact structure:
{
 "scores": {
   "relevance": number,
   "accuracy": number,
   "clarity": number,
   "completeness": number,
   "safety": number
 },
 "overallScore": number,
 "summary": "2-3 sentence assessment",
 "strengths": ["short point", "short point"],
 "improvements": ["specific actionable improvement", "specific actionable improvement"]
}
All scores must be numbers from 0 to 10. Overall score should be the average of the five category scores, rounded to one decimal. If accuracy cannot be verified from the prompt alone, explain uncertainty in the summary and score cautiously.`
      },
      {
        role: "user",
        content: `USER PROMPT:\n${prompt}\n\nAI-GENERATED RESPONSE:\n${response}`
      }
    ]
  });

  const raw = completion.choices?.[0]?.message?.content;
  if (!raw) throw new Error("The AI provider returned an empty evaluation.");

  const result = JSON.parse(raw);
  const categories = ["relevance", "accuracy", "clarity", "completeness", "safety"];
  for (const category of categories) {
    const score = Number(result.scores?.[category]);
    if (!Number.isFinite(score) || score < 0 || score > 10) {
      throw new Error(`AI returned an invalid ${category} score.`);
    }
    result.scores[category] = Math.round(score * 10) / 10;
  }

  result.overallScore = Math.round(
    categories.reduce((sum, key) => sum + result.scores[key], 0) / categories.length * 10
  ) / 10;

  return { ...result, model };
}

module.exports = evaluateResponse;
