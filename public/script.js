const root = document.documentElement;
const log = document.getElementById("log");
const form = document.getElementById("form");
const input = document.getElementById("input");
const chips = document.getElementById("chips");
const sendBtn = document.getElementById("send");
const mascot = document.getElementById("mascot");
const canvas = document.getElementById("fx");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SUGGESTIONS = [
  "Présente-toi",
  "Quelles sont tes compétences ?",
  "Quelles sont mes soft skills ?",
  "Pourquoi me choisir ?",
  "Parle-moi de tes projets",
  "Quelles certifications as-tu ?",
  "Comment te contacter ?",
];

// Petit esprit de la forêt (mascotte originale) — ses yeux suivent le curseur
const SPIRIT = `
<svg class="spirit" viewBox="0 0 100 100" aria-hidden="true">
  <ellipse class="shadow" cx="50" cy="93" rx="26" ry="4.5" fill="rgba(0,0,0,.14)"/>
  <g class="body">
    <path d="M50 18c-21 0-34 16-34 36 0 20 13 34 34 34s34-14 34-34c0-20-13-36-34-36z" fill="#fffdf6" stroke="#3b3437" stroke-width="3"/>
    <g class="leaf"><path d="M50 18c0-8 4-13 12-14-1 8-5 13-12 14z" fill="#a9c58b" stroke="#3b3437" stroke-width="3" stroke-linejoin="round"/></g>
    <g class="look"><g class="eyes"><ellipse cx="38" cy="52" rx="4.5" ry="6.5" fill="#3b3437"/><ellipse cx="62" cy="52" rx="4.5" ry="6.5" fill="#3b3437"/></g></g>
    <ellipse cx="29" cy="64" rx="5.5" ry="3.2" fill="#e8868a" opacity=".6"/>
    <ellipse cx="71" cy="64" rx="5.5" ry="3.2" fill="#e8868a" opacity=".6"/>
    <path d="M44 66q6 6 12 0" stroke="#3b3437" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;
mascot.innerHTML = SPIRIT;

/* =====================================================
   Effets : parallaxe, yeux qui suivent, ondes, pétales
   ===================================================== */
const TAU = Math.PI * 2;
const PETALS = ["#e8868a", "#f1bba3", "#a9c58b", "#ecd6bd"];
let W = 0, H = 0;
let px = innerWidth / 2, py = innerHeight / 2;      // position du pointeur
let tx = 0, ty = 0, mx = 0, my = 0;                  // parallaxe cible / lissée
let lx = 0, ly = 0;                                  // regard lissé
let thinking = false;
const ripples = [], particles = [];
const sparkles = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), p: Math.random() * TAU, s: 0.7 + Math.random() * 1.5 }));
const seaTop = () => H * 0.62;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", resize);
resize();

function ripple(x, y, max = 90, delay = 0) {
  if (reduceMotion) return;
  ripples.push({ x, y, r: 2, max, delay });
  if (ripples.length > 40) ripples.shift();
}
function burst(x, y, n = 14) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 260, vy: -(90 + Math.random() * 190),
      rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 8,
      size: 4 + Math.random() * 5, life: 0, max: 1.4 + Math.random() * 1,
      color: PETALS[(Math.random() * PETALS.length) | 0],
    });
  }
  if (particles.length > 160) particles.splice(0, particles.length - 160);
}

addEventListener("pointermove", (e) => {
  px = e.clientX; py = e.clientY;
  tx = (px / W - 0.5) * 2; ty = (py / H - 0.5) * 2;
  if (py > seaTop() && Math.hypot(px - (ripple.lx || 0), py - (ripple.ly || 0)) > 38) {
    ripple(px, py, 70);
    ripple.lx = px; ripple.ly = py;
  }
});
addEventListener("pointerdown", (e) => {
  if (e.target.closest(".app")) return;
  if (e.clientY > seaTop()) {
    ripple(e.clientX, e.clientY, 120);
    ripple(e.clientX, e.clientY, 170, 0.15);
    ripple(e.clientX, e.clientY, 220, 0.3);
  } else {
    burst(e.clientX, e.clientY, 16);
  }
});

function hopMascot(cls = "hop") {
  mascot.classList.remove("hop", "nod");
  void mascot.offsetWidth; // relance l'animation
  mascot.classList.add(cls);
}
function mascotCenter() {
  const r = mascot.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
mascot.addEventListener("click", () => {
  hopMascot();
  const c = mascotCenter();
  burst(c.x, c.y - 10, 12);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  const t = now / 1000;

  // parallaxe lissée
  mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
  root.style.setProperty("--mx", mx.toFixed(3));
  root.style.setProperty("--my", my.toFixed(3));

  // regard de l'esprit : suit le curseur, regarde en haut quand il réfléchit
  const c = mascotCenter();
  let gx, gy;
  if (thinking) { gx = Math.sin(t * 2.2) * 2.2; gy = -3.2; }
  else {
    const dx = px - c.x, dy = py - c.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 180);
    gx = (dx / d) * 3.2 * k; gy = (dy / d) * 3.2 * k;
  }
  lx += (gx - lx) * 0.15; ly += (gy - ly) * 0.15;
  root.style.setProperty("--lx", lx.toFixed(2));
  root.style.setProperty("--ly", ly.toFixed(2));

  // canvas
  ctx.clearRect(0, 0, W, H);
  const top = seaTop();

  // scintillements sur la mer
  ctx.fillStyle = "rgb(255,250,240)";
  for (const s of sparkles) {
    const a = Math.pow(Math.max(0, Math.sin(t * 1.3 + s.p)), 4);
    if (a < 0.03) continue;
    const x = s.x * W, y = top + 8 + Math.pow(s.y, 1.4) * (H - top - 12), r = s.s * (1 + a);
    ctx.globalAlpha = a * 0.9;
    ctx.fillRect(x - r * 2.2, y - 0.6, r * 4.4, 1.2);
    ctx.fillRect(x - 0.6, y - r * 1.4, 1.2, r * 2.8);
  }

  // ondes
  ctx.lineWidth = 1.6;
  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i];
    if (rp.delay > 0) { rp.delay -= dt; continue; }
    rp.r += 70 * dt;
    const a = 1 - rp.r / rp.max;
    if (a <= 0) { ripples.splice(i, 1); continue; }
    ctx.globalAlpha = a * 0.8;
    ctx.strokeStyle = "rgb(255,250,240)";
    ctx.beginPath();
    ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.3, 0, 0, TAU);
    ctx.stroke();
  }

  // pétales
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life += dt;
    if (p.life > p.max) { particles.splice(i, 1); continue; }
    p.vy += 150 * dt; p.vx *= 0.992;
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    ctx.globalAlpha = Math.min(1, (p.max - p.life) * 1.5);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.size, p.size * 0.55, p.rot, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  requestAnimationFrame(frame);
}
if (!reduceMotion) requestAnimationFrame(frame);

/* =====================================================
   Chat
   ===================================================== */
const history = []; // [{ role: "user" | "assistant", content: "..." }]

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

// Texte du modèle -> HTML sûr (gras, liens, e-mails, listes, paragraphes)
function renderText(text) {
  const html = escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(?:https?:\/\/|www\.)[^\s<]+/g, (url) => {
      const m = url.match(/[.,;:!?)]+$/);
      const tail = m ? m[0] : "";
      const clean = tail ? url.slice(0, -tail.length) : url;
      const href = clean.startsWith("www.") ? `https://${clean}` : clean;
      return `<a href="${href}" target="_blank" rel="noopener noreferrer">${clean}</a>${tail}`;
    })
    .replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.-]*\w)/g, '$1<a href="mailto:$2">$2</a>');
  return html
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split("\n");
      if (lines.every((l) => /^\s*[-•*]\s+/.test(l))) {
        return `<ul class="plain">${lines.map((l) => `<li>${l.replace(/^\s*[-•*]\s+/, "")}</li>`).join("")}</ul>`;
      }
      if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
        return `<ol class="plain">${lines.map((l) => `<li>${l.replace(/^\s*\d+[.)]\s+/, "")}</li>`).join("")}</ol>`;
      }
      return `<p>${lines.join("<br>")}</p>`;
    })
    .join("");
}

// Fait apparaître le texte mot à mot
function revealWords(el) {
  if (reduceMotion) return;
  let i = 0;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((n) => {
    if (!n.nodeValue.trim()) return;
    const frag = document.createDocumentFragment();
    n.nodeValue.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(part));
      const s = document.createElement("span");
      s.className = "w";
      s.textContent = part;
      s.style.animationDelay = `${Math.min(i++ * 24, 2600)}ms`;
      frag.appendChild(s);
    });
    n.parentNode.replaceChild(frag, n);
  });
}

function scrollDown() { log.scrollTop = log.scrollHeight; }

function addMessage(html, who) {
  const row = document.createElement("div");
  row.className = `row ${who}`;
  if (who === "bot") {
    const av = document.createElement("div");
    av.className = "avatar";
    av.innerHTML = SPIRIT;
    row.appendChild(av);
  }
  const bubble = document.createElement("div");
  bubble.className = `msg ${who}`;
  bubble.innerHTML = html;
  bubble.dir = "auto"; // gère l'arabe (droite -> gauche)
  row.appendChild(bubble);
  log.appendChild(row);
  scrollDown();
  return bubble;
}

function setBotText(bubble, text) {
  bubble.innerHTML = renderText(text);
  revealWords(bubble);
  scrollDown();
}

function setThinking(on) {
  thinking = on;
  mascot.classList.toggle("think", on);
}

async function send(text) {
  const clean = text.trim();
  if (!clean || sendBtn.disabled) return;

  addMessage(`<p>${escapeHtml(clean)}</p>`, "user");
  history.push({ role: "user", content: clean });
  input.value = "";
  sendBtn.disabled = true;
  setThinking(true);
  const sb = sendBtn.getBoundingClientRect();
  burst(sb.left + sb.width / 2, sb.top, 8);

  const typing = addMessage('<span class="dots" aria-label="L\'assistant écrit"><i></i><i></i><i></i></span>', "bot");
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Une erreur est survenue, réessayez.");
    history.push({ role: "assistant", content: data.reply });
    setBotText(typing, data.reply);
    hopMascot();
    const r = typing.getBoundingClientRect();
    burst(r.left + 20, r.top, 10);
  } catch (err) {
    history.pop(); // on retire la question qui a échoué
    typing.innerHTML = `<p>${escapeHtml(err.message)}</p>`;
  } finally {
    setThinking(false);
    sendBtn.disabled = false;
    scrollDown();
    input.focus();
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  send(input.value);
});
input.addEventListener("input", () => hopMascot("nod")); // l'esprit hoche la tête quand on écrit

SUGGESTIONS.forEach((s) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = s;
  b.addEventListener("click", () => {
    const r = b.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top, 6);
    send(s);
  });
  chips.appendChild(b);
});

setBotText(
  addMessage("", "bot"),
  "Bonjour, je suis l'esprit de ce portfolio. Posez-moi n'importe quelle question sur le profil, les projets ou les certifications de Siwar."
);
setTimeout(() => hopMascot(), 900);