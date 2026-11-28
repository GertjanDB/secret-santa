import { GIVERS, PAYLOADS } from "./data.js?v=20261128c";
import { decryptText, normalizeCode } from "./crypto.js?v=20261128c";

const panel = document.getElementById("panel");
const lede = document.getElementById("lede");
const snow = document.getElementById("snow");

const SINGULAR = new Set(["opi", "omi"]);

function makeSnow() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const count = window.innerWidth < 500 ? 28 : 42;
  for (let i = 0; i < count; i++) {
    const flake = document.createElement("span");
    flake.className = "flake";
    flake.textContent = "•";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${8 + Math.random() * 10}px`;
    flake.style.animationDuration = `${9 + Math.random() * 14}s`;
    flake.style.animationDelay = `${-Math.random() * 18}s`;
    flake.style.setProperty("--drift", `${-30 + Math.random() * 60}px`);
    flake.style.opacity = String(0.35 + Math.random() * 0.5);
    snow.appendChild(flake);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showNames() {
  lede.textContent = "Kies je naam en ontdek voor welk kind jij een cadeautje koopt.";
  panel.innerHTML = `<div class="names">${GIVERS.map(
    (giver) =>
      `<button class="name-btn" type="button" data-id="${escapeHtml(giver.id)}">${escapeHtml(giver.name)}</button>`
  ).join("")}</div>`;
  panel.querySelectorAll(".name-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const giver = GIVERS.find((item) => item.id === btn.dataset.id);
      if (giver) showCode(giver);
    });
  });
}

function showCode(giver) {
  lede.textContent = "Vul je persoonlijke code in om je kind te zien.";
  panel.classList.remove("panel-enter");
  void panel.offsetWidth;
  panel.classList.add("panel-enter");
  panel.innerHTML = `
    <button class="back" type="button">← Andere naam kiezen</button>
    <h2 class="hello">Hallo, ${escapeHtml(giver.name)}</h2>
    <p class="hint">Je code is een kerstwoord. Die heb je apart gekregen.</p>
    <form id="code-form" autocomplete="off">
      <label for="code">Persoonlijke code</label>
      <input class="field" id="code" name="code" inputmode="text" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="24" placeholder="kerstwoord" required>
      <p class="error" id="error" role="alert"></p>
      <button class="primary" type="submit" id="submit">Onthul</button>
    </form>
  `;
  panel.querySelector(".back").addEventListener("click", showNames);
  const form = panel.querySelector("#code-form");
  const input = panel.querySelector("#code");
  const error = panel.querySelector("#error");
  const submit = panel.querySelector("#submit");
  input.focus();
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.textContent = "";
    input.classList.remove("shake");
    const code = normalizeCode(input.value);
    if (!code) {
      error.textContent = "Vul eerst je code in.";
      return;
    }
    submit.disabled = true;
    submit.textContent = "Even geduld…";
    try {
      const payload = JSON.parse(await decryptText(code, giver.name, PAYLOADS[giver.id]));
      if (!payload?.kid || !payload?.parents) throw new Error("onvolledig");
      showReveal(giver, payload);
    } catch {
      error.textContent = "Die code klopt niet. Kijk je code nog eens na. Als je deze pagina eerder al open had, vernieuw die eerst (op een telefoon: sluit het tabblad en open de link opnieuw) en probeer het dan nog eens.";
      input.classList.add("shake");
      input.focus();
      input.select();
      submit.disabled = false;
      submit.textContent = "Onthul";
    }
  });
}

function showReveal(giver, payload) {
  const singular = SINGULAR.has(giver.id);
  const verb = singular
    ? `${giver.name}, jij koopt een cadeautje voor`
    : `${giver.name}, jullie kopen een cadeautje voor`;
  lede.textContent = "Dit blijft tussen ons.";
  panel.classList.remove("panel-enter");
  void panel.offsetWidth;
  panel.classList.add("panel-enter");
  panel.innerHTML = `
    <button class="back" type="button">← Terug naar de namen</button>
    <div class="reveal">
      <svg class="gift" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="8" y="26" width="48" height="30" rx="4" fill="#9c2f45"/>
        <rect x="8" y="20" width="48" height="10" rx="2" fill="#b53b54"/>
        <rect x="29" y="20" width="6" height="36" fill="#e0c07a"/>
        <path d="M32 20c-8-10-18-6-14 2 3 5 14 6 14 6s11-1 14-6c4-8-6-12-14-2z" fill="#e0c07a"/>
      </svg>
      <p class="kicker">${escapeHtml(verb)}</p>
      <p class="kid">${escapeHtml(payload.kid)}</p>
      <p class="ask">(vraag gerust aan ${escapeHtml(payload.parents)} waarmee je ${escapeHtml(payload.kid)} een plezier kan doen)</p>
      <p class="budget">Het budget is €25.</p>
    </div>
  `;
  panel.querySelector(".back").addEventListener("click", showNames);
}

makeSnow();
showNames();
