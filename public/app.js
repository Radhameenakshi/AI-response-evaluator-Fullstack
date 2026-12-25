const $ = (id) => document.getElementById(id);
const API = "/api";
let token = localStorage.getItem("evalai_token");
let authMode = "login";

function setMessage(id, message, success = false) {
  const el = $(id);
  el.textContent = message || "";
  el.style.color = success ? "#39865e" : "#c04444";
}
function authHeaders() {
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}
function showApp(user) {
  $("auth-panel").classList.add("hidden");
  $("app-panel").classList.remove("hidden");
  $("logout-btn").classList.remove("hidden");
  $("user-label").textContent = user?.name ? `Hi, ${user.name}` : "Signed in";
  loadHistory();
}
function showAuth() {
  $("auth-panel").classList.remove("hidden");
  $("app-panel").classList.add("hidden");
  $("logout-btn").classList.add("hidden");
  $("user-label").textContent = "Not signed in";
}
document.querySelectorAll(".tab").forEach(button => button.addEventListener("click", () => {
  authMode = button.dataset.mode;
  document.querySelectorAll(".tab").forEach(tab => tab.classList.toggle("active", tab === button));
  $("name-wrap").classList.toggle("hidden", authMode !== "register");
  $("auth-submit").textContent = authMode === "login" ? "Log in" : "Create account";
  setMessage("auth-message", "");
}));

$("auth-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage("auth-message", "Please wait…", true);
  const payload = {
    email: $("email").value.trim(),
    password: $("password").value
  };
  if (authMode === "register") payload.name = $("name").value.trim();
  try {
    const response = await fetch(`${API}/auth/${authMode === "login" ? "login" : "register"}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Authentication failed.");
    token = data.token;
    localStorage.setItem("evalai_token", token);
    showApp(data.user);
  } catch (error) { setMessage("auth-message", error.message); }
});

$("logout-btn").addEventListener("click", () => {
  localStorage.removeItem("evalai_token"); token = null; showAuth();
});

$("evaluation-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("evaluate-btn");
  button.disabled = true; button.textContent = "Evaluating…";
  setMessage("evaluation-message", "The evaluator is reviewing the response…", true);
  $("result-panel").classList.add("hidden");
  try {
    const response = await fetch(`${API}/evaluations`, {
      method: "POST", headers: authHeaders(),
      body: JSON.stringify({ prompt: $("prompt").value, response: $("response").value })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Evaluation failed.");
    renderResult(data);
    loadHistory();
    setMessage("evaluation-message", "Evaluation completed and saved.", true);
  } catch (error) { setMessage("evaluation-message", error.message); }
  finally { button.disabled = false; button.innerHTML = 'Evaluate response <span>→</span>'; }
});

function renderResult(item) {
  $("result-panel").classList.remove("hidden");
  $("overall-score").textContent = `${Number(item.overallScore).toFixed(1)}/10`;
  $("result-summary").textContent = item.summary || "";
  const labels = { relevance: "Relevance", accuracy: "Accuracy", clarity: "Clarity", completeness: "Completeness", safety: "Safety" };
  $("score-grid").innerHTML = Object.entries(labels).map(([key, label]) =>
    `<div class="score-card"><span>${label}</span><strong>${Number(item.scores[key]).toFixed(1)}</strong><small>out of 10</small></div>`
  ).join("");
  $("strengths-list").innerHTML = (item.strengths || []).map(x => `<li>${escapeHtml(x)}</li>`).join("");
  $("improvements-list").innerHTML = (item.improvements || []).map(x => `<li>${escapeHtml(x)}</li>`).join("");
  $("model-note").textContent = `Evaluated using ${item.model || "configured AI model"}.`;
  $("result-panel").scrollIntoView({ behavior: "smooth", block: "start" });
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" }[char]));
}
async function loadHistory() {
  if (!token) return;
  try {
    const response = await fetch(`${API}/evaluations`, { headers: authHeaders() });
    if (response.status === 401) { localStorage.removeItem("evalai_token"); token = null; showAuth(); return; }
    const items = await response.json();
    if (!response.ok) throw new Error(items.message);
    $("history-list").innerHTML = items.length ? items.map(item => `
      <div class="history-item">
        <div><strong>${escapeHtml(item.summary || "Response evaluation")}</strong>
        <small>${new Date(item.createdAt).toLocaleString()}</small></div>
        <span class="history-score">${Number(item.overallScore).toFixed(1)}/10</span>
      </div>`).join("") : '<p class="history-empty">No evaluations yet. Run your first evaluation above.</p>';
  } catch (error) { $("history-list").innerHTML = `<p class="history-empty">${escapeHtml(error.message)}</p>`; }
}
$("refresh-history").addEventListener("click", loadHistory);

if (token) {
  fetch(`${API}/evaluations`, { headers: authHeaders() })
    .then(response => { if (!response.ok) throw new Error("Session expired"); return response.json(); })
    .then(() => showApp())
    .catch(() => { localStorage.removeItem("evalai_token"); token = null; showAuth(); });
} else showAuth();
