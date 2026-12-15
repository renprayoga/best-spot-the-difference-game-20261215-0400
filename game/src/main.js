// main.js — The Tidepool Post Office, a spot-the-difference hunt in three
// hand-painted scenes. Two near-identical pictures stand side by side;
// click every difference on either picture before the clock runs out.
// Mouse and keyboard both play: arrows/WASD move a crosshair, Enter or
// Space clicks it, H spends a hint, P pauses, M mutes, R restarts.

import { SCENES, PANEL_W, PANEL_H } from "./scenes.js";
import { circle, ellipse, ring, roundRect, poly, strokeLine, star, label } from "./art.js";
import {
  playFind, playMiss, playHint, playTick, playSceneClear, playGameOver,
  playClick, toggleMute, isMuted,
} from "./audio.js";

const W = 1280, H = 720;
const PANEL_Y = 150;
const LEFT_X = 34, RIGHT_X = W - 34 - PANEL_W;
const MISS_PENALTY = 5;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const game = {
  screen: "menu",          // menu | play | complete | gameover
  sceneIndex: 0,
  found: new Set(),
  foundOrder: [],
  score: 0,
  combo: 0,
  bestCombo: 0,
  misses: 0,
  hintsLeft: 0,
  timeLeft: 0,
  message: "",
  messageAt: 0,
  hint: null,              // {diff, until}
  missMark: null,          // {x, y, panel, until}
  particles: [],
  markerBorn: new Map(),   // diff id -> timestamp, for the pop-in
  paused: false,
  blink: false,            // hold B: the copy flashes back to the original
  crosshair: { x: W / 2, y: PANEL_Y + PANEL_H / 2, visible: false },
  stars: [0, 0, 0],
  totalScore: 0,
  lastTickSecond: -1,
  startedAt: 0,
};

function scene() { return SCENES[game.sceneIndex]; }
function remaining() { return scene().differences.length - game.found.size; }

function startScene(index, keepTotal = true) {
  game.sceneIndex = index;
  game.screen = "play";
  game.found = new Set();
  game.foundOrder = [];
  game.combo = 0;
  game.misses = 0;
  game.hintsLeft = scene().hints;
  game.timeLeft = scene().time;
  game.hint = null;
  game.missMark = null;
  game.particles = [];
  game.markerBorn = new Map();
  game.paused = false;
  game.lastTickSecond = -1;
  if (!keepTotal) { game.totalScore = 0; game.stars = [0, 0, 0]; }
  game.score = 0;
  say(`${scene().title} — find ${scene().differences.length} differences!`);
}

function say(text) {
  game.message = text;
  game.messageAt = performance.now();
}

function burst(x, y, color) {
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 40 + Math.random() * 110;
    game.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
      born: performance.now(), life: 650 + Math.random() * 350, color,
    });
  }
}

function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { side: "left", lx: x - LEFT_X, ly: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { side: "right", lx: x - RIGHT_X, ly: y - PANEL_Y };
  return null;
}

function guess(x, y) {
  if (game.screen !== "play" || game.paused) return;
  const p = panelAt(x, y);
  if (!p) return;
  const hit = scene().differences.find((d) =>
    !game.found.has(d.id) && Math.hypot(d.x - p.lx, d.y - p.ly) <= d.r);
  if (hit) {
    game.found.add(hit.id);
    game.foundOrder.push(hit.id);
    game.markerBorn.set(hit.id, performance.now());
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const gained = 100 + (game.combo - 1) * 25;
    game.score += gained;
    if (game.hint && game.hint.diff.id === hit.id) game.hint = null;
    burst(LEFT_X + hit.x, PANEL_Y + hit.y, "#ffd166");
    burst(RIGHT_X + hit.x, PANEL_Y + hit.y, "#7fd4a8");
    playFind(game.combo);
    say(`${hit.label}. +${gained}${game.combo > 1 ? ` · combo ×${game.combo}` : ""} — ${remaining()} to go.`);
    if (remaining() === 0) finishScene();
  } else {
    const already = scene().differences.some((d) =>
      game.found.has(d.id) && Math.hypot(d.x - p.lx, d.y - p.ly) <= d.r);
    if (already) { say("Already found that one — keep hunting."); return; }
    game.combo = 0;
    game.misses += 1;
    game.timeLeft = Math.max(0, game.timeLeft - MISS_PENALTY);
    game.missMark = { x: p.lx, y: p.ly, side: p.side, until: performance.now() + 700 };
    playMiss();
    say(`Not a difference. −${MISS_PENALTY} seconds.`);
    if (game.timeLeft <= 0) gameOver();
  }
}

function useHint() {
  if (game.screen !== "play" || game.paused) return;
  const left = scene().differences.filter((d) => !game.found.has(d.id));
  if (!left.length) return;
  if (game.hintsLeft <= 0) { say("No hints left — trust your eyes."); return; }
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 50);
  const diff = left[Math.floor(Math.random() * left.length)];
  game.hint = { diff, until: performance.now() + 2600 };
  playHint();
  say("A hint ring pulses around one difference…");
}

function finishScene() {
  const timeBonus = Math.round(game.timeLeft) * 5;
  const perfect = game.misses === 0 ? 300 : 0;
  game.score += timeBonus + perfect;
  game.totalScore += game.score;
  const stars = game.misses === 0 && game.timeLeft > scene().time * 0.35 ? 3
    : game.misses <= 3 ? 2 : 1;
  game.stars[game.sceneIndex] = Math.max(game.stars[game.sceneIndex], stars);
  game.screen = "complete";
  game.lastBonus = { timeBonus, perfect, stars };
  playSceneClear();
  saveBest();
}

function gameOver() {
  game.screen = "gameover";
  playGameOver();
  saveBest();
}

function saveBest() {
  try {
    const best = Number(localStorage.getItem("tidepool-best") || 0);
    if (game.totalScore > best) localStorage.setItem("tidepool-best", String(game.totalScore));
  } catch { /* private mode: the hunt goes on without a ledger */ }
}

function bestScore() {
  try { return Number(localStorage.getItem("tidepool-best") || 0); } catch { return 0; }
}

/* ------------------------------ drawing ------------------------------ */

function drawBackdrop(now) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0d4257");
  g.addColorStop(0.6, "#09303f");
  g.addColorStop(1, "#06222e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Drifting bubbles in the frame itself.
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % W;
    const y = H - ((now / 26 + i * 97) % (H + 40));
    ring(ctx, x, y, 2 + (i % 4), "rgba(160,220,235,0.20)", 1.4);
  }
}

function drawPanel(x, alt, now, title) {
  ctx.save();
  roundRect(ctx, x - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 20, "#f3dfba");
  roundRect(ctx, x - 3, PANEL_Y - 3, PANEL_W + 6, PANEL_H + 6, 17, "#8a5a33");
  ctx.beginPath();
  ctx.roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(x, PANEL_Y);
  scene().paint(ctx, alt, now / 1000);
  ctx.restore();
  // Panel tag tucked inside the top-left corner, clear of the timer bar.
  ctx.font = "bold 15px Georgia, serif";
  const tw = ctx.measureText(title).width + 26;
  roundRect(ctx, x + 12, PANEL_Y + 12, tw, 28, 14, "rgba(6,34,46,0.72)");
  label(ctx, title, x + 12 + tw / 2, PANEL_Y + 27, 15, "#ffe9a8");
}

function drawMarkers(now) {
  scene().differences.forEach((d) => {
    if (!game.found.has(d.id)) return;
    const n = game.foundOrder.indexOf(d.id) + 1;
    const age = Math.min(1, (now - (game.markerBorn.get(d.id) || now)) / 320);
    const pop = 1 + Math.sin(age * Math.PI) * 0.35;
    for (const px of [LEFT_X, RIGHT_X]) {
      const x = px + d.x, y = PANEL_Y + d.y, r = Math.max(24, d.r * 0.72) * pop;
      ctx.save();
      ctx.shadowColor = "rgba(255,209,102,0.9)";
      ctx.shadowBlur = 14;
      ring(ctx, x, y, r, "#ffd166", 5);
      ctx.restore();
      ring(ctx, x, y, r, "rgba(255,255,255,0.85)", 2);
      circle(ctx, x + r * 0.72, y - r * 0.72, 13, "#c75146");
      ring(ctx, x + r * 0.72, y - r * 0.72, 13, "#fff3cf", 2.5);
      label(ctx, String(n), x + r * 0.72, y - r * 0.71, 15, "#fff3cf");
    }
  });
  if (game.hint && now < game.hint.until) {
    const d = game.hint.diff;
    const pulse = 1 + Math.sin(now / 130) * 0.16;
    for (const px of [LEFT_X, RIGHT_X]) {
      ring(ctx, px + d.x, PANEL_Y + d.y, (d.r + 14) * pulse, "rgba(127,212,168,0.95)", 5);
      ring(ctx, px + d.x, PANEL_Y + d.y, (d.r + 26) * pulse, "rgba(127,212,168,0.4)", 3);
    }
  }
  if (game.missMark && now < game.missMark.until) {
    const px = game.missMark.side === "left" ? LEFT_X : RIGHT_X;
    const x = px + game.missMark.x, y = PANEL_Y + game.missMark.y;
    strokeLine(ctx, x - 15, y - 15, x + 15, y + 15, "#e23b3b", 7);
    strokeLine(ctx, x + 15, y - 15, x - 15, y + 15, "#e23b3b", 7);
  }
}

function drawParticles(now) {
  game.particles = game.particles.filter((p) => now - p.born < p.life);
  for (const p of game.particles) {
    const u = (now - p.born) / p.life;
    const x = p.x + p.vx * u * 0.9;
    const y = p.y + p.vy * u * 0.9 + 90 * u * u;
    ctx.globalAlpha = 1 - u;
    star(ctx, x, y, 6 - u * 3, p.color, 4);
    ctx.globalAlpha = 1;
  }
}

function formatTime(s) {
  const m = Math.floor(s / 60), ss = Math.ceil(s % 60);
  return `${m}:${String(ss === 60 ? 0 : ss).padStart(2, "0")}`;
}

function drawHud(now) {
  label(ctx, "THE TIDEPOOL POST OFFICE", 36, 42, 30, "#ffe9a8", "left");
  label(ctx, scene().subtitle, 38, 72, 17, "#9fd3dd", "left", "normal");

  // The great remaining counter, centre top.
  const cx = W / 2;
  circle(ctx, cx, 58, 47, "#f3dfba");
  ring(ctx, cx, 58, 47, "#c75146", 5);
  label(ctx, String(remaining()), cx, 48, 44, "#7c2d26");
  label(ctx, remaining() === 1 ? "LEFT" : "LEFT", cx, 82, 14, "#8a5a33");
  label(ctx, `of ${scene().differences.length} differences`, cx, 122, 15, "#cfe8ee", "center", "normal");

  // Score, combo, hints on the right.
  label(ctx, `SCORE ${game.score + (game.screen === "play" ? 0 : 0)}`, W - 36, 38, 24, "#ffe9a8", "right");
  label(ctx, game.combo > 1 ? `COMBO ×${game.combo}` : `BEST ${Math.max(bestScore(), game.totalScore)}`,
    W - 36, 68, 17, game.combo > 1 ? "#7fd4a8" : "#9fd3dd", "right");
  label(ctx, `HINTS ${"●".repeat(game.hintsLeft)}${"○".repeat(Math.max(0, scene().hints - game.hintsLeft))}`,
    W - 36, 94, 17, "#cfe8ee", "right");

  // Timer bar under the header; it reddens and pulses when time is short.
  const frac = Math.max(0, game.timeLeft / scene().time);
  roundRect(ctx, 36, 104, 430, 16, 8, "rgba(255,255,255,0.14)");
  const urgent = game.timeLeft <= 20 && game.screen === "play";
  roundRect(ctx, 36, 104, Math.max(16, 430 * frac), 16, 8,
    urgent && Math.floor(now / 300) % 2 ? "#e23b3b" : frac < 0.25 ? "#e87c2e" : "#2a9d6e");
  label(ctx, `⏱ ${formatTime(game.timeLeft)}`, 482, 113, 20, urgent ? "#ff9e8a" : "#cfe8ee", "left");

  // Progress pips for the hunt.
  const total = scene().differences.length;
  for (let i = 0; i < total; i++) {
    const x = cx - ((total - 1) * 26) / 2 + i * 26;
    if (i < game.found.size) { circle(ctx, x, 640, 9, "#ffd166"); label(ctx, "✓", x, 641, 12, "#7c2d26"); }
    else ring(ctx, x, 640, 9, "rgba(207,232,238,0.6)", 2.5);
  }
}

const BUTTONS = [
  { id: "hint", text: "💡 Hint (H)", x: 36, y: 656, w: 150, h: 44 },
  { id: "pause", text: "⏸ Pause (P)", x: 198, y: 656, w: 150, h: 44 },
  { id: "restart", text: "↻ Restart (R)", x: 360, y: 656, w: 160, h: 44 },
  { id: "menu", text: "☰ Scenes", x: 532, y: 656, w: 140, h: 44 },
  { id: "mute", text: "🔊 Sound (M)", x: W - 196, y: 656, w: 160, h: 44 },
];

function drawFooter(now) {
  if (game.message) {
    const age = now - game.messageAt;
    ctx.globalAlpha = age > 5200 ? Math.max(0, 1 - (age - 5200) / 900) : 1;
    label(ctx, game.message, W / 2, 622, 19, "#ffe9a8");
    ctx.globalAlpha = 1;
  }
  for (const b of BUTTONS) {
    const text = b.id === "mute" ? (isMuted() ? "🔇 Muted (M)" : b.text)
      : b.id === "pause" ? (game.paused ? "▶ Resume (P)" : b.text) : b.text;
    roundRect(ctx, b.x, b.y, b.w, b.h, 12, "rgba(243,223,186,0.14)");
    ctx.strokeStyle = "rgba(243,223,186,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 12); ctx.stroke();
    label(ctx, text, b.x + b.w / 2, b.y + b.h / 2 + 1, 17, "#f3dfba");
  }
  label(ctx, "Click either picture · arrows + Enter hunt · hold B to blink-compare", 878, 679, 14, "#7fb3c0", "center", "normal");
}

function drawCrosshair() {
  if (!game.crosshair.visible || game.screen !== "play") return;
  const { x, y } = game.crosshair;
  ring(ctx, x, y, 20, "#ffd166", 3);
  strokeLine(ctx, x - 30, y, x - 10, y, "#ffd166", 3);
  strokeLine(ctx, x + 10, y, x + 30, y, "#ffd166", 3);
  strokeLine(ctx, x, y - 30, x, y - 10, "#ffd166", 3);
  strokeLine(ctx, x, y + 10, x, y + 30, "#ffd166", 3);
  circle(ctx, x, y, 3, "#ffd166");
}

function drawMenu(now) {
  label(ctx, "THE TIDEPOOL POST OFFICE", W / 2, 96, 52, "#ffe9a8");
  label(ctx, "a spot-the-difference hunt in three painted scenes", W / 2, 140, 22, "#cfe8ee", "center", "normal");
  label(ctx, "Two near-identical pictures. Click every difference on either one before the clock runs out.",
    W / 2, 176, 19, "#9fd3dd", "center", "normal");
  SCENES.forEach((s, i) => {
    const x = 84 + i * 392, y = 216, w = 352, h = 330;
    roundRect(ctx, x, y, w, h, 18, "rgba(243,223,186,0.10)");
    ctx.strokeStyle = "rgba(243,223,186,0.5)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
    // Miniature of the scene, painted by the game's own painter.
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x + 16, y + 16, w - 32, 200, 12); ctx.clip();
    ctx.translate(x + 16, y + 16);
    ctx.scale((w - 32) / PANEL_W, 200 / PANEL_H);
    const keep = game.sceneIndex;
    s.paint(ctx, new Set(), now / 1000);
    game.sceneIndex = keep;
    ctx.restore();
    label(ctx, s.title.replace(/^The /, ""), x + w / 2, y + 238, 21, "#ffe9a8");
    label(ctx, `${s.differences.length} differences · ${formatTime(s.time)} · ${s.hints} hints`,
      x + w / 2, y + 264, 16, "#cfe8ee", "center", "normal");
    for (let k = 0; k < 3; k++) {
      star(ctx, x + w / 2 - 30 + k * 30, y + 290, 12,
        k < game.stars[i] ? "#ffd166" : "rgba(207,232,238,0.35)");
    }
    label(ctx, `press ${i + 1} or click`, x + w / 2, y + 316, 13, "#7fb3c0", "center", "normal");
  });
  label(ctx, "Mouse: click a difference · Keyboard: arrows move the crosshair, Enter clicks, H hint, P pause, M mute",
    W / 2, 600, 17, "#9fd3dd", "center", "normal");
  label(ctx, `Best total score: ${bestScore()}   ·   A miss costs ${MISS_PENALTY} seconds   ·   Combos pay extra`,
    W / 2, 636, 17, "#ffe9a8", "center", "normal");
}

function drawOverlay(now) {
  ctx.fillStyle = "rgba(4,26,36,0.72)";
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2;
  roundRect(ctx, cx - 330, 168, 660, 384, 24, "#f7ead0");
  ctx.strokeStyle = "#c75146"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(cx - 330, 168, 660, 384, 24); ctx.stroke();
  if (game.screen === "complete") {
    label(ctx, "✉  SCENE DELIVERED!", cx, 226, 40, "#7c2d26");
    label(ctx, scene().title, cx, 268, 22, "#6b4423", "center", "normal");
    const st = game.lastBonus?.stars || 1;
    for (let k = 0; k < 3; k++) {
      const pop = 1 + Math.max(0, Math.sin(now / 240 + k)) * 0.08;
      star(ctx, cx - 64 + k * 64, 322, 27 * pop, k < st ? "#f4b63c" : "#d9c9a8");
    }
    label(ctx, `Scene score ${game.score}   ·   time bonus +${game.lastBonus?.timeBonus || 0}` +
      (game.lastBonus?.perfect ? `   ·   perfect +${game.lastBonus.perfect}` : ""),
      cx, 378, 20, "#4a3520");
    label(ctx, `Total ${game.totalScore}   ·   misses ${game.misses}   ·   best combo ×${game.bestCombo}`,
      cx, 410, 18, "#6b4423", "center", "normal");
    const last = game.sceneIndex === SCENES.length - 1;
    label(ctx, last ? "Every letter delivered. Press Enter to play again."
      : "Press Enter for the next scene, or click.", cx, 470, 20, "#7c2d26");
  } else {
    label(ctx, "🌊  THE TIDE CAME IN", cx, 226, 40, "#7c2d26");
    label(ctx, `${remaining()} difference${remaining() === 1 ? "" : "s"} still hiding in ${scene().title}.`,
      cx, 282, 21, "#6b4423", "center", "normal");
    // Reveal the unfound ones so the player learns where they hid.
    scene().differences.forEach((d, i) => {
      label(ctx, `${game.found.has(d.id) ? "✓" : "•"} ${d.label}`,
        cx - 250 + (i % 2) * 270, 330 + Math.floor(i / 2) * 30, 15,
        game.found.has(d.id) ? "#2a7d4f" : "#a93f36", "left", "normal");
    });
    label(ctx, "Press Enter to retry this scene, or click.", cx, 516, 20, "#7c2d26");
  }
}

function drawPaused() {
  ctx.fillStyle = "rgba(4,26,36,0.66)";
  ctx.fillRect(0, 0, W, H);
  label(ctx, "⏸  PAUSED", W / 2, H / 2 - 20, 54, "#ffe9a8");
  label(ctx, "The tide waits for no one — except now. Press P to resume.",
    W / 2, H / 2 + 34, 20, "#cfe8ee", "center", "normal");
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.screen === "play" && !game.paused && !shotMode) {
    game.timeLeft -= dt;
    const sec = Math.ceil(game.timeLeft);
    if (sec <= 10 && sec !== game.lastTickSecond && sec > 0) {
      game.lastTickSecond = sec;
      playTick();
    }
    if (game.timeLeft <= 0) { game.timeLeft = 0; gameOver(); }
  }
  drawBackdrop(now);
  if (game.screen === "menu") {
    drawMenu(now);
  } else {
    const alt = new Set(scene().differences.map((d) => d.id));
    drawPanel(LEFT_X, new Set(), now, "ORIGINAL");
    // Blink-compare: holding B paints the copy as the original for as long
    // as it is held, so changed details visibly flicker — at a score cost
    // of nothing but the seconds it takes. Found markers stay put.
    drawPanel(RIGHT_X, game.blink ? new Set() : alt, now,
      game.blink ? "BLINK! (release B)" : "THE COPY — spot what changed");
    drawMarkers(now);
    drawParticles(now);
    drawHud(now);
    drawFooter(now);
    drawCrosshair();
    if (game.paused) drawPaused();
    if (game.screen === "complete" || game.screen === "gameover") drawOverlay(now);
  }
  requestAnimationFrame(frame);
}

/* ------------------------------ input ------------------------------ */

function canvasPos(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - r.left) * (W / r.width),
    y: (event.clientY - r.top) * (H / r.height),
  };
}

canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  const { x, y } = canvasPos(event);
  game.crosshair = { x, y, visible: false };
  if (game.screen === "menu") {
    SCENES.forEach((s, i) => {
      const bx = 84 + i * 392;
      if (x >= bx && x <= bx + 352 && y >= 216 && y <= 546) {
        playClick();
        startScene(i, i !== 0);
      }
    });
    return;
  }
  if (game.screen === "complete" || game.screen === "gameover") { advance(); return; }
  const b = BUTTONS.find((btn) => x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h);
  if (b) { pressButton(b.id); return; }
  guess(x, y);
});

function pressButton(id) {
  playClick();
  if (id === "hint") useHint();
  else if (id === "pause") game.paused = !game.paused;
  else if (id === "restart") startScene(game.sceneIndex);
  else if (id === "menu") game.screen = "menu";
  else if (id === "mute") say(toggleMute() ? "Sound off." : "Sound on.");
}

function advance() {
  playClick();
  if (game.screen === "gameover") startScene(game.sceneIndex);
  else if (game.sceneIndex < SCENES.length - 1) startScene(game.sceneIndex + 1);
  else { game.screen = "menu"; }
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
  if (game.screen === "menu") {
    if (["1", "2", "3"].includes(key)) startScene(Number(key) - 1, key !== "1");
    return;
  }
  if (game.screen === "complete" || game.screen === "gameover") {
    if (key === "enter" || key === " ") advance();
    return;
  }
  const step = event.shiftKey ? 42 : 16;
  const move = (dx, dy) => {
    game.crosshair.visible = true;
    game.crosshair.x = Math.max(LEFT_X, Math.min(RIGHT_X + PANEL_W, game.crosshair.x + dx));
    game.crosshair.y = Math.max(PANEL_Y, Math.min(PANEL_Y + PANEL_H, game.crosshair.y + dy));
  };
  if (key === "arrowleft" || key === "a") move(-step, 0);
  else if (key === "arrowright" || key === "d") move(step, 0);
  else if (key === "arrowup" || key === "w") move(0, -step);
  else if (key === "arrowdown" || key === "s") move(0, step);
  else if (key === "enter" || key === " ") guess(game.crosshair.x, game.crosshair.y);
  else if (key === "h") useHint();
  else if (key === "p") game.paused = !game.paused;
  else if (key === "m") say(toggleMute() ? "Sound off." : "Sound on.");
  else if (key === "r") startScene(game.sceneIndex);
  else if (key === "escape") game.screen = "menu";
  else if (key === "b") game.blink = true;
});

window.addEventListener("keyup", (event) => {
  if (event.key.toLowerCase() === "b") game.blink = false;
});

/* --------------------- screenshot staging (real play states) --------------------- */
// ?shot=play|hint|menu|complete stages a genuine mid-hunt state so the
// maker's screenshots are real renders of this code, never mock-ups.
function stageShot() {
  if (!shotMode) return;
  if (shotMode === "menu") { game.stars = [3, 2, 0]; return; }
  if (shotMode === "play") {
    startScene(0, false);
    for (const d of scene().differences.slice(0, 3)) {
      game.found.add(d.id); game.foundOrder.push(d.id);
      game.markerBorn.set(d.id, performance.now() - 1000);
    }
    game.score = 375; game.combo = 3; game.timeLeft = 104;
    say("The porthole lamp went out. +150 · combo ×3 — 5 to go.");
  } else if (shotMode === "hint") {
    startScene(1, false);
    for (const d of scene().differences.slice(0, 4)) {
      game.found.add(d.id); game.foundOrder.push(d.id);
      game.markerBorn.set(d.id, performance.now() - 1000);
    }
    game.score = 550; game.combo = 4; game.timeLeft = 121; game.hintsLeft = 2;
    game.hint = { diff: scene().differences[7], until: performance.now() + 60000 };
    say("A hint ring pulses around one difference…");
  } else if (shotMode === "complete") {
    startScene(2, false);
    for (const d of scene().differences) {
      game.found.add(d.id); game.foundOrder.push(d.id);
      game.markerBorn.set(d.id, performance.now() - 1000);
    }
    game.timeLeft = 83; game.misses = 1; game.bestCombo = 7; game.score = 1500;
    finishScene();
  }
  game.messageAt = performance.now();
}

stageShot();
canvas.focus();
requestAnimationFrame(frame);
