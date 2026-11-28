import { GIVERS, PAYLOADS } from "./data.js?v=20261128f";
import { decryptText, normalizeCode } from "./crypto.js?v=20261128f";

const panel = document.getElementById("panel");
const lede = document.getElementById("lede");
const snow = document.getElementById("snow");

const SINGULAR = new Set(["opi", "omi"]);

const LOG_URL = "https://script.google.com/macros/s/AKfycbzalXQxo39QHejpb71R-5xyRpA0ALqmQCxdKWTWmBuI0lY5xcKiAfYYoeaSTpACMSs/exec";
const LOG_QUEUE_KEY = "ss-look-queue";
let logFlushing = false;

function shortDevice() {
  const ua = navigator.userAgent || "";
  let device = "onbekend";
  if (/iPhone|iPod/.test(ua)) device = "iPhone";
  else if (/iPad/.test(ua)) device = "iPad";
  else if (/Android/.test(ua)) device = "Android";
  else if (/Macintosh/.test(ua)) device = "Mac";
  else if (/Windows/.test(ua)) device = "Windows";
  else if (/CrOS/.test(ua)) device = "Chromebook";
  else if (/Linux/.test(ua)) device = "Linux";

  let browser = "browser";
  if (/Edg\//.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/.test(ua)) browser = "Opera";
  else if (/Chrome\//.test(ua) || /CriOS\//.test(ua)) browser = "Chrome";
  else if (/Firefox\//.test(ua) || /FxiOS/.test(ua)) browser = "Firefox";
  else if (/Safari\//.test(ua)) browser = "Safari";

  return device + " · " + browser;
}

function readLogQueue() {
  try {
    const list = JSON.parse(localStorage.getItem(LOG_QUEUE_KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeLogQueue(list) {
  try {
    localStorage.setItem(LOG_QUEUE_KEY, JSON.stringify(list.slice(-50)));
  } catch {
    /* logging mag de site nooit blokkeren */
  }
}

function logLook(name) {
  if (!LOG_URL) return;
  const entry = {
    id: (crypto.randomUUID && crypto.randomUUID()) || String(Date.now()) + "-" + Math.random(),
    ts: Date.now(),
    naam: name,
    toestel: shortDevice(),
  };
  const list = readLogQueue();
  list.push(entry);
  writeLogQueue(list);
  setTimeout(flushLooks, 0);
}

async function flushLooks() {
  if (!LOG_URL || logFlushing) return;
  logFlushing = true;
  try {
    let list = readLogQueue();
    while (list.length) {
      const entry = list[0];
      await fetch(LOG_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ ts: entry.ts, naam: entry.naam, toestel: entry.toestel }),
      });
      list = readLogQueue().filter((item) => item.id !== entry.id);
      writeLogQueue(list);
    }
  } catch {
    /* geen netwerk: later opnieuw proberen */
  } finally {
    logFlushing = false;
  }
}

if (LOG_URL) setInterval(flushLooks, 30000);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const CANDY_CANE = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 58V24c0-10 8-18 18-18s18 8 18 18" fill="none" stroke="#f6f1ea" stroke-width="12" stroke-linecap="round"/><path d="M22 58V24c0-10 8-18 18-18s18 8 18 18" fill="none" stroke="#e23b4a" stroke-width="12" stroke-linecap="round" stroke-dasharray="6 8"/></svg>`;
const BAUBLE = `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="28" y="6" width="8" height="10" rx="2" fill="#ffd56a"/><circle cx="32" cy="38" r="20" fill="#d62828"/><circle cx="32" cy="38" r="13" fill="none" stroke="#ffd56a" stroke-width="2.2"/><circle cx="24" cy="31" r="5" fill="#ff8a82" opacity="0.55"/></svg>`;

const FALLING = [
  { type: "svg", html: CANDY_CANE },
  { type: "emoji", glyph: "🎄" },
  { type: "svg", html: BAUBLE },
  { type: "emoji", glyph: "🎅" },
  { type: "emoji", glyph: "❄️" },
  { type: "emoji", glyph: "🎁" },
  { type: "emoji", glyph: "⭐" },
  { type: "emoji", glyph: "☃️" },
  { type: "emoji", glyph: "🧦" },
];

function makeFalling() {
  snow.replaceChildren();
  if (reduceMotion.matches) return;
  const small = window.innerWidth < 500 || window.innerHeight < 700;
  const count = small ? 10 : 16;
  for (let i = 0; i < count; i++) {
    const kind = FALLING[i % FALLING.length];
    const el = document.createElement("span");
    el.className = "fall-item";
    el.setAttribute("aria-hidden", "true");
    if (kind.type === "svg") el.innerHTML = kind.html;
    else el.textContent = kind.glyph;
    const size = 16 + Math.random() * 18;
    el.style.setProperty("--size", `${size}px`);
    el.style.left = `${4 + Math.random() * 88}%`;
    el.style.setProperty("--drift", `${-48 + Math.random() * 96}px`);
    el.style.setProperty("--rot", `${160 + Math.random() * 280}deg`);
    el.style.setProperty("--duration", `${10 + Math.random() * 12}s`);
    el.style.setProperty("--delay", `${-Math.random() * 16}s`);
    el.style.opacity = String(0.78 + Math.random() * 0.22);
    snow.appendChild(el);
  }
}

function watchKeyboard() {
  const viewport = window.visualViewport;
  if (!viewport) return;
  const update = () => {
    const hidden = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
    document.documentElement.style.setProperty("--keyboard-inset", `${hidden}px`);
  };
  viewport.addEventListener("resize", update);
  viewport.addEventListener("scroll", update);
  update();
}

function keepSubmitVisible() {
  const submit = document.getElementById("submit");
  const input = document.getElementById("code");
  if (submit) {
    submit.scrollIntoView({ block: "end", behavior: reduceMotion.matches ? "auto" : "smooth" });
  } else if (input) {
    input.scrollIntoView({ block: "center", behavior: reduceMotion.matches ? "auto" : "smooth" });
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
  panel.classList.remove("wiggle");
  panel.innerHTML = `<div class="names">${GIVERS.map(
    (giver, index) =>
      `<button class="name-btn" type="button" data-id="${escapeHtml(giver.id)}" style="--i:${index}">${escapeHtml(giver.name)}</button>`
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
  panel.classList.remove("panel-enter", "wiggle");
  void panel.offsetWidth;
  panel.classList.add("panel-enter");
  panel.innerHTML = `
    <button class="back" type="button">← Andere naam kiezen</button>
    <h2 class="hello">Hallo, ${escapeHtml(giver.name)}</h2>
    <p class="hint">Je code is een kerstwoord. Die heb je apart gekregen.</p>
    <form id="code-form" autocomplete="off">
      <label for="code">Persoonlijke code</label>
      <input class="field" id="code" name="code" inputmode="text" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="24" enterkeyhint="go" placeholder="kerstwoord" required>
      <p class="error" id="error" role="alert"></p>
      <button class="primary" type="submit" id="submit">Onthul</button>
    </form>
  `;
  panel.querySelector(".back").addEventListener("click", showNames);
  const form = panel.querySelector("#code-form");
  const input = panel.querySelector("#code");
  const error = panel.querySelector("#error");
  const submit = panel.querySelector("#submit");
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;
  if (!isCoarse) input.focus();
  input.addEventListener("focus", () => {
    requestAnimationFrame(() => setTimeout(keepSubmitVisible, 150));
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    error.textContent = "";
    input.classList.remove("shake");
    panel.classList.remove("wiggle");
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
      logLook(giver.name);
      showReveal(giver, payload);
    } catch {
      error.textContent = "Die code klopt niet. Kijk je code nog eens na. Als je deze pagina eerder al open had, vernieuw die eerst (op een telefoon: sluit het tabblad en open de link opnieuw) en probeer het dan nog eens.";
      void panel.offsetWidth;
      input.classList.add("shake");
      panel.classList.add("wiggle");
      input.focus();
      input.select();
      submit.disabled = false;
      submit.textContent = "Onthul";
      keepSubmitVisible();
    }
  });
}

function burstPieces() {
  if (reduceMotion.matches) return "";
  const glyphs = ["🎄", "🎅", "❄️", "🎁", "⭐", "☃️", "🧦", "✨"];
  return glyphs.concat(glyphs).map((glyph, index) => {
    const angle = (index / 16) * Math.PI * 2 + (index % 3) * 0.2;
    const dist = 56 + (index % 5) * 14;
    const tx = `${Math.cos(angle) * dist}px`;
    const ty = `${Math.sin(angle) * dist - 20}px`;
    const spin = `${-80 + index * 24}deg`;
    const size = `${14 + (index % 4) * 4}px`;
    const delay = `${(index % 6) * 30}ms`;
    return `<i style="--tx:${tx};--ty:${ty};--spin:${spin};--size:${size};animation-delay:${delay}">${glyph}</i>`;
  }).join("");
}

function showReveal(giver, payload) {
  const singular = SINGULAR.has(giver.id);
  const verb = singular
    ? `${giver.name}, jij koopt een cadeautje voor`
    : `${giver.name}, jullie kopen een cadeautje voor`;
  lede.textContent = "Dit blijft tussen ons.";
  panel.classList.remove("panel-enter", "wiggle");
  void panel.offsetWidth;
  panel.classList.add("panel-enter");
  panel.innerHTML = `
    <button class="back" type="button">← Terug naar de namen</button>
    <div class="reveal">
      <div class="present">
        <div class="burst" aria-hidden="true">${burstPieces()}</div>
        <div class="present-lid"></div>
        <div class="present-box"></div>
      </div>
      <p class="kicker">${escapeHtml(verb)}</p>
      <p class="kid">${escapeHtml(payload.kid)}</p>
      <p class="ask">(vraag gerust aan ${escapeHtml(payload.parents)} waarmee je ${escapeHtml(payload.kid)} een plezier kan doen)</p>
      <p class="budget">Het budget is €25.</p>
    </div>
  `;
  panel.querySelector(".back").addEventListener("click", showNames);
}

watchKeyboard();
makeFalling();
let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(makeFalling, 250);
});
showNames();
