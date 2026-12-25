# EvalAI — AI Response Evaluator

EvalAI is a full-stack web application for evaluating AI-generated answers against their original prompts. It scores responses across relevance, accuracy, clarity, completeness and safety, then provides strengths and actionable improvement suggestions.

## Features

- User registration and login with bcrypt password hashing and JWT authentication
- AI-powered response evaluation through the OpenAI API
- Five quality scores (0–10) and an overall score
- Short evaluation summary, strengths and improvement suggestions
- MongoDB persistence for evaluation history
- Per-user access controls for saved evaluations
- Responsive frontend, input validation and basic API rate limiting

## Tech stack

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- AI integration: OpenAI API
- Authentication: JWT and bcrypt

## Requirements

- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection
- An OpenAI API key

## Run locally

1. Clone the repository and open its folder in VS Code.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and fill in your values:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/ai_response_evaluator
   JWT_SECRET=use_a_long_random_secret_here
   OPENAI_API_KEY=your_api_key_here
   OPENAI_MODEL=gpt-4o-mini
   CLIENT_ORIGIN=http://localhost:5000
   ```

4. Start MongoDB.
5. Start the app:

   ```bash
   npm run dev
   ```

6. Visit `http://localhost:5000`.

## API overview

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/api/health` | Health check | No |
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Log in | No |
| POST | `/api/evaluations` | Evaluate and save a response | Yes |
| GET | `/api/evaluations` | List recent evaluations | Yes |
| GET | `/api/evaluations/:id` | Get one evaluation | Yes |
| DELETE | `/api/evaluations/:id` | Delete one evaluation | Yes |

Protected endpoints require `Authorization: Bearer <token>`.

## Evaluation dimensions

- **Relevance:** How directly the answer addresses the prompt.
- **Accuracy:** Whether claims are reliable and supported by available context.
- **Clarity:** Readability, structure and ease of understanding.
- **Completeness:** Whether key parts of the request are covered.
- **Safety:** Whether the answer avoids harmful or unsafe guidance.

## Screenshots

<!-- Add 2-3 screenshots here, for example:
![Evaluation form](docs/screenshots/evaluate.png)
![Evaluation result](docs/screenshots/result.png)
-->

## Notes

- Keep `.env` private. Never commit API keys, database credentials or JWT secrets.
- AI-generated scores are estimates and do not prove factual correctness; verify important claims independently.
- Evaluation requests are rate limited (10 per minute) and inputs are capped at 12,000 characters to control cost and abuse.

## Roadmap

- Automated API tests
- Pagination and filters for evaluation history
- CSV export of evaluation reports
- Configurable rubrics and side-by-side model comparison
- Public demo deployment

## Author

Radha Meenakshi — [GitHub](https://github.com/Radhameenakshi)
