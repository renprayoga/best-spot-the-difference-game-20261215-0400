// scenes.js — the three hand-painted panels of The Tidepool Post Office.
// Each painter draws one 560x440 picture. The left panel is painted with an
// empty `alt` set; the right panel with the set of planted difference ids,
// so a difference is exactly one branch in the painter and the two pictures
// can never drift apart anywhere else. Decorative scatter uses a seeded
// generator, identical for both panels.

import {
  circle, ellipse, ring, roundRect, poly, strokeLine, curve, star,
  glowDot, label, verticalGradient, seededRandom,
} from "./art.js";

export const PANEL_W = 560;
export const PANEL_H = 440;

/* ------------------------------------------------------------------ */
/* Scene 1 — The Tidepool Post Office (8 differences, gentle)         */
/* ------------------------------------------------------------------ */

function paintTidepool(ctx, alt, t) {
  const bob = Math.sin(t * 1.4) * 3;
  ctx.fillStyle = verticalGradient(ctx, PANEL_H, [
    [0, "#7fd4d9"], [0.45, "#2e93a8"], [1, "#14607a"],
  ]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Sun rays slanting through the water.
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = "#fff7d6";
  for (const x of [40, 170, 320, 460]) {
    poly(ctx, [[x, 0], [x + 54, 0], [x + 130, PANEL_H], [x + 30, PANEL_H]], "#fff7d6");
  }
  ctx.restore();

  // Distant reef silhouettes.
  poly(ctx, [[0, 330], [70, 268], [150, 322], [230, 282], [330, 330], [430, 276], [560, 326], [560, 440], [0, 440]], "rgba(10,70,92,0.45)");

  // Sandy floor with pebbles and shells.
  poly(ctx, [[0, 372], [140, 356], [300, 370], [450, 354], [560, 368], [560, 440], [0, 440]], "#ecd9a8");
  const rnd = seededRandom(41);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * PANEL_W, y = 372 + rnd() * 60;
    ellipse(ctx, x, y, 3 + rnd() * 6, 2 + rnd() * 3, i % 3 ? "#dcc48e" : "#f6ead0");
  }

  // Seaweed fronds framing the scene.
  for (const [x, h, c] of [[26, 150, "#1e7d5a"], [52, 110, "#2a9d6e"], [516, 140, "#1e7d5a"], [540, 100, "#2a9d6e"], [492, 84, "#37b57f"]]) {
    curve(ctx, [[x, 440], [x - 12, 440 - h * 0.4], [x + 12, 440 - h * 0.75], [x - 4, 440 - h]], c, 9);
    curve(ctx, [[x + 10, 440], [x + 20, 440 - h * 0.35], [x + 2, 440 - h * 0.7]], c, 6);
  }

  // Coral clusters.
  for (const [x, y, c] of [[70, 372, "#ff8a7a"], [486, 378, "#ff9e6e"], [128, 392, "#f473b8"]]) {
    for (const [dx, dy, r] of [[0, 0, 16], [-16, 6, 12], [16, 6, 12], [-7, -13, 10], [9, -12, 9]]) {
      circle(ctx, x + dx, y + dy, r, c);
    }
    circle(ctx, x, y - 4, 6, "#ffd9c9");
  }

  // The post office: a giant spiral shell hut.
  ellipse(ctx, 272, 330, 128, 26, "rgba(0,0,0,0.18)");
  circle(ctx, 272, 238, 104, "#f7c8a0");
  circle(ctx, 272, 238, 104, "rgba(0,0,0,0)");
  for (const [r, c] of [[88, "#f2b183"], [70, "#f7c8a0"], [52, "#eda06e"], [36, "#f7c8a0"], [22, "#e88f5c"]]) {
    ring(ctx, 272, 238, r, c, 13);
  }
  // Shell ridges.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.4;
    strokeLine(ctx, 272 + Math.cos(a) * 34, 238 + Math.sin(a) * 34,
      272 + Math.cos(a) * 100, 238 + Math.sin(a) * 100, "rgba(190,105,60,0.35)", 5);
  }
  // Door arch and step.
  roundRect(ctx, 238, 272, 68, 92, 30, "#7a4a2b");
  roundRect(ctx, 246, 280, 52, 84, 24, "#96603a");
  circle(ctx, 290, 324, 5, "#ffd68c");
  roundRect(ctx, 226, 360, 92, 12, 6, "#c9a876");

  // Porthole window — difference: lamp lit or dark.
  circle(ctx, 252, 214, 30, "#8a5a33");
  circle(ctx, 252, 214, 24, alt.has("porthole") ? "#17394a" : "#ffe9a8");
  if (!alt.has("porthole")) glowDot(ctx, 252, 214, 9, "rgba(255,214,140,0.85)");
  else { circle(ctx, 244, 206, 5, "rgba(255,255,255,0.5)"); }
  strokeLine(ctx, 252, 190, 252, 238, "#8a5a33", 4);
  strokeLine(ctx, 228, 214, 276, 214, "#8a5a33", 4);

  // Hanging sign — difference: the arrow flips direction.
  strokeLine(ctx, 356, 118, 356, 146, "#6b4423", 5);
  roundRect(ctx, 306, 142, 104, 40, 10, "#8a5a33");
  roundRect(ctx, 312, 148, 92, 28, 7, "#f3dfba");
  label(ctx, "POST", 348, 163, 21, "#6b4423");
  const dir = alt.has("sign-arrow") ? -1 : 1;
  poly(ctx, [[392, 156], [392 + dir * 14, 163], [392, 170]], "#c75146");

  // Mailbox on a coral post — difference: flag up (red) or down (teal).
  roundRect(ctx, 428, 330, 10, 52, "#8a5a33");
  roundRect(ctx, 402, 292, 64, 42, 18, "#c75146");
  roundRect(ctx, 402, 292, 64, 14, 7, "#a93f36");
  roundRect(ctx, 414, 308, 40, 7, 3, "#7c2d26");
  label(ctx, "MAIL", 434, 326, 11, "#ffe9d6");
  if (alt.has("mail-flag")) {
    roundRect(ctx, 458, 316, 22, 12, 3, "#1e8a8a");
    strokeLine(ctx, 460, 292, 460, 328, "#5c3a1e", 4);
  } else {
    strokeLine(ctx, 460, 292, 460, 262, "#5c3a1e", 4);
    roundRect(ctx, 460, 258, 24, 14, 3, "#e23b3b");
  }

  // Parcel stack by the door — difference: the top stamp changes colour.
  roundRect(ctx, 322, 340, 62, 40, 5, "#d9b078");
  strokeLine(ctx, 353, 340, 353, 380, "#a97f4c", 4);
  roundRect(ctx, 334, 312, 48, 32, 5, "#e8c48c");
  strokeLine(ctx, 358, 312, 358, 344, "#b98d55", 4);
  roundRect(ctx, 366, 318, 13, 15, 2, alt.has("stamp") ? "#2a9d6e" : "#c75146");
  circle(ctx, 372, 325, 3.5, "#fff3cf");

  // Turtle postman with a mail satchel — difference: cap or no cap.
  const tx = 168, ty = 338 + bob * 0.4;
  ellipse(ctx, tx, ty + 34, 58, 10, "rgba(0,0,0,0.15)");
  ellipse(ctx, tx - 34, ty + 22, 16, 8, "#5da271", -0.5);
  ellipse(ctx, tx + 36, ty + 24, 16, 8, "#5da271", 0.5);
  ellipse(ctx, tx, ty, 52, 36, "#3f7d5c");
  ellipse(ctx, tx, ty - 4, 44, 29, "#57a773");
  for (const [dx, dy] of [[-22, -12], [0, -18], [22, -12], [-12, 6], [14, 6]]) {
    ellipse(ctx, tx + dx, ty + dy, 11, 8, "#3f7d5c");
  }
  circle(ctx, tx + 56, ty - 8, 17, "#7cc493");
  circle(ctx, tx + 62, ty - 12, 3.2, "#17394a");
  curve(ctx, [[tx + 58, ty - 1], [tx + 64, ty + 2], [tx + 70, ty - 1]], "#2c5c40", 2.5);
  roundRect(ctx, tx - 8, ty + 6, 40, 28, 6, "#b5793f");
  roundRect(ctx, tx - 8, ty + 6, 40, 11, 5, "#96603a");
  roundRect(ctx, tx + 2, ty + 18, 20, 12, 2, "#fff3cf");
  poly(ctx, [[tx + 2, ty + 18], [tx + 12, ty + 25], [tx + 22, ty + 18]], "#e8c48c");
  if (!alt.has("turtle-cap")) {
    ellipse(ctx, tx + 54, ty - 22, 19, 9, "#c75146");
    roundRect(ctx, tx + 62, ty - 24, 20, 6, 3, "#a93f36");
    circle(ctx, tx + 54, ty - 28, 5, "#ffd68c");
  }

  // Lead fish and its school — difference: the leader's colour.
  const fish = (x, y, s, body, fin) => {
    ellipse(ctx, x, y, 26 * s, 14 * s, body);
    poly(ctx, [[x - 24 * s, y], [x - 40 * s, y - 13 * s], [x - 40 * s, y + 13 * s]], fin);
    poly(ctx, [[x - 2 * s, y - 12 * s], [x + 8 * s, y - 22 * s], [x + 12 * s, y - 10 * s]], fin);
    circle(ctx, x + 14 * s, y - 3 * s, 3.4 * s, "#17394a");
    curve(ctx, [[x + 4 * s, y - 10 * s], [x + 10 * s, y], [x + 4 * s, y + 10 * s]], fin, 3 * s);
  };
  fish(118, 92 + bob, 1.15, alt.has("lead-fish") ? "#9b6dd6" : "#ff9e4f", alt.has("lead-fish") ? "#7a4fb5" : "#e87c2e");
  fish(64, 128 - bob, 0.8, "#ffd166", "#e8a93c");
  fish(176, 130 + bob * 0.7, 0.7, "#6ec6d8", "#3f96ad");
  fish(96, 168, 0.6, "#f473b8", "#d14f92");

  // Jellyfish drifting top-right — difference: pink or blue bell.
  const jx = 478, jy = 92 + bob;
  const bell = alt.has("jellyfish") ? "#5aa9e6" : "#f49ac1";
  const tent = alt.has("jellyfish") ? "#2e6fb5" : "#d14f92";
  ctx.beginPath();
  ctx.arc(jx, jy, 30, Math.PI, 0);
  ctx.quadraticCurveTo(jx + 18, jy + 14, jx, jy + 8);
  ctx.quadraticCurveTo(jx - 18, jy + 14, jx - 30, jy);
  ctx.fillStyle = bell;
  ctx.fill();
  circle(ctx, jx - 10, jy - 12, 5, "rgba(255,255,255,0.55)");
  circle(ctx, jx + 9, jy - 18, 4, "rgba(255,255,255,0.45)");
  for (let i = -2; i <= 2; i++) {
    curve(ctx, [[jx + i * 11, jy + 10], [jx + i * 13, jy + 34], [jx + i * 9, jy + 56]], tent, 4);
  }

  // Starfish on the sand — difference: present or gone.
  if (!alt.has("starfish")) {
    star(ctx, 96, 398, 24, "#ff8a5c", 5, -0.4);
    star(ctx, 96, 398, 13, "#ffb08a", 5, -0.4);
    circle(ctx, 96, 398, 4, "#c75146");
  }
  star(ctx, 452, 408, 15, "#f4c95d", 5, 0.3);

  // Anchor and rope, crab, bottles, bubbles.
  strokeLine(ctx, 44, 300, 44, 356, "#5c6b73", 7);
  ring(ctx, 44, 292, 10, "#5c6b73", 5);
  curve(ctx, [[20, 336], [44, 362], [68, 336]], "#5c6b73", 7);
  poly(ctx, [[14, 330], [28, 326], [24, 342]], "#5c6b73");
  poly(ctx, [[74, 330], [60, 326], [64, 342]], "#5c6b73");
  const crabX = 516, crabY = 402;
  ellipse(ctx, crabX, crabY, 20, 13, "#e2603f");
  circle(ctx, crabX - 24, crabY - 14, 10, "#e2603f");
  circle(ctx, crabX + 24, crabY - 14, 10, "#e2603f");
  circle(ctx, crabX - 6, crabY - 14, 3, "#17394a");
  circle(ctx, crabX + 6, crabY - 14, 3, "#17394a");
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    strokeLine(ctx, crabX + s * 16, crabY + 6 + i * 3, crabX + s * 30, crabY + 14 + i * 4, "#c75146", 4);
  }
  const rnd2 = seededRandom(97);
  for (let i = 0; i < 26; i++) {
    const x = rnd2() * PANEL_W, y = rnd2() * 330;
    ring(ctx, x, y, 2.5 + rnd2() * 5, "rgba(255,255,255,0.55)", 1.6);
  }
}

/* ------------------------------------------------------------------ */
/* Scene 2 — The Alpine Observatory Café (10 differences, medium)      */
/* ------------------------------------------------------------------ */

function paintObservatory(ctx, alt, t) {
  ctx.fillStyle = verticalGradient(ctx, PANEL_H, [
    [0, "#16264f"], [0.55, "#2c4470"], [1, "#4a5f8a"],
  ]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  const rnd = seededRandom(7);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * PANEL_W, y = rnd() * 240, r = rnd() * 1.8 + 0.6;
    circle(ctx, x, y, r, `rgba(255,246,220,${0.45 + rnd() * 0.55})`);
  }
  // A small constellation — difference: its brightest star.
  const con = [[438, 52], [462, 74], [488, 62], [508, 88], [530, 76]];
  for (let i = 0; i < con.length - 1; i++) {
    strokeLine(ctx, con[i][0], con[i][1], con[i + 1][0], con[i + 1][1], "rgba(255,240,200,0.4)", 1.5);
  }
  for (const [x, y] of con) circle(ctx, x, y, 2.6, "#fff3cf");
  if (!alt.has("constellation")) {
    star(ctx, 488, 62, 11, "#ffe9a8", 4);
    glowDot(ctx, 488, 62, 4, "rgba(255,233,168,0.8)");
  }

  // Moon — difference: crescent or full.
  glowDot(ctx, 78, 72, 16, "rgba(255,240,200,0.5)");
  circle(ctx, 78, 72, 30, "#f7ead0");
  circle(ctx, 66, 62, 6, "#e8d9b8");
  circle(ctx, 90, 84, 5, "#e8d9b8");
  if (!alt.has("moon")) circle(ctx, 96, 60, 26, "#1b2c55");

  // Mountains with snow caps.
  poly(ctx, [[-10, 300], [90, 150], [180, 300]], "#33456e");
  poly(ctx, [[62, 196], [90, 150], [118, 196], [102, 186], [90, 198], [76, 186]], "#eef4fb");
  poly(ctx, [[120, 310], [250, 128], [380, 310]], "#2a3c63");
  poly(ctx, [[214, 180], [250, 128], [286, 180], [266, 168], [250, 184], [234, 168]], "#f4f8fd");
  poly(ctx, [[330, 300], [450, 168], [570, 300]], "#33456e");
  poly(ctx, [[420, 204], [450, 168], [480, 204], [464, 194], [450, 206], [436, 194]], "#eef4fb");

  // Snowy ground.
  poly(ctx, [[0, 330], [150, 316], [330, 330], [560, 318], [560, 440], [0, 440]], "#e9f1f9");
  const rnd2 = seededRandom(23);
  for (let i = 0; i < 30; i++) {
    ellipse(ctx, rnd2() * PANEL_W, 340 + rnd2() * 90, 8 + rnd2() * 16, 3 + rnd2() * 4, "rgba(190,210,235,0.5)");
  }

  // Pine trees; the tall one may host an owl (difference).
  const pine = (x, y, s) => {
    roundRect(ctx, x - 5 * s, y - 26 * s, 10 * s, 28 * s, 3, "#5c3a1e");
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * s, top = y - (118 - i * 34) * s;
      poly(ctx, [[x - w / 2, top + 44 * s], [x, top], [x + w / 2, top + 44 * s]], i % 2 ? "#1e5c46" : "#256e52");
      poly(ctx, [[x - w / 4, top + 22 * s], [x, top], [x + w / 4, top + 22 * s]], "rgba(240,248,255,0.85)");
    }
  };
  pine(52, 386, 1.15); pine(512, 392, 1.25); pine(462, 372, 0.85); pine(96, 368, 0.8);
  if (!alt.has("owl")) {
    const ox = 96, oy = 272;
    ellipse(ctx, ox, oy, 13, 17, "#8a6a45");
    ellipse(ctx, ox, oy + 6, 8, 11, "#d9c39a");
    circle(ctx, ox - 5, oy - 7, 5.5, "#fff3cf");
    circle(ctx, ox + 5, oy - 7, 5.5, "#fff3cf");
    circle(ctx, ox - 5, oy - 7, 2.6, "#17394a");
    circle(ctx, ox + 5, oy - 7, 2.6, "#17394a");
    poly(ctx, [[ox - 3, oy - 1], [ox + 3, oy - 1], [ox, oy + 4]], "#e8a93c");
    poly(ctx, [[ox - 11, oy - 14], [ox - 6, oy - 20], [ox - 3, oy - 13]], "#8a6a45");
    poly(ctx, [[ox + 11, oy - 14], [ox + 6, oy - 20], [ox + 3, oy - 13]], "#8a6a45");
  }

  // Observatory dome with telescope — difference: the telescope's band.
  roundRect(ctx, 286, 252, 118, 116, 8, "#7d8aa5");
  roundRect(ctx, 286, 252, 118, 16, 8, "#66738e");
  ctx.beginPath();
  ctx.arc(345, 254, 62, Math.PI, 0);
  ctx.fillStyle = "#aebbd2";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(345, 254, 62, Math.PI, 0);
  ctx.strokeStyle = "#8796b3";
  ctx.lineWidth = 4;
  ctx.stroke();
  roundRect(ctx, 330, 186, 30, 68, 6, "#2c3a55");
  ctx.save();
  ctx.translate(345, 210);
  ctx.rotate(-0.62);
  roundRect(ctx, -14, -86, 28, 92, 10, "#d8b25c");
  roundRect(ctx, -14, -86, 28, 16, 8, "#8a6a2b");
  roundRect(ctx, -14, -44, 28, 13, 4, alt.has("telescope-band") ? "#c75146" : "#2e7d8a");
  circle(ctx, 0, -86, 11, "#bfe6f2");
  ctx.restore();
  roundRect(ctx, 326, 308, 38, 60, 14, "#4a3520");
  circle(ctx, 356, 340, 4, "#ffd68c");
  // Wreath on the observatory door — difference.
  if (!alt.has("wreath")) {
    ring(ctx, 345, 326, 13, "#2a7d4f", 7);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, 345 + Math.cos(a) * 13, 326 + Math.sin(a) * 13, 3.4, "#e23b3b");
    }
  }
  roundRect(ctx, 368, 276, 26, 30, 4, "#ffe9a8");
  strokeLine(ctx, 381, 276, 381, 306, "#66738e", 3);

  // Café cabin — difference: one window's curtain.
  roundRect(ctx, 118, 262, 150, 106, 8, "#8a5a33");
  for (let i = 0; i < 5; i++) strokeLine(ctx, 122, 282 + i * 20, 264, 282 + i * 20, "rgba(90,55,25,0.5)", 3);
  poly(ctx, [[104, 268], [193, 208], [282, 268]], "#5c3a1e");
  poly(ctx, [[104, 268], [193, 208], [282, 268], [262, 268], [193, 224], [124, 268]], "#f0f6fc");
  roundRect(ctx, 140, 240, 106, 26, 8, "#6b4423");
  label(ctx, "CAFÉ ★ LUMEN", 193, 254, 13, "#ffe9a8");
  // Windows.
  for (const wx of [136, 216]) {
    roundRect(ctx, wx, 284, 38, 42, 5, "#ffe9a8");
    glowDot(ctx, wx + 19, 305, 7, "rgba(255,214,140,0.55)");
    strokeLine(ctx, wx + 19, 284, wx + 19, 326, "#6b4423", 3);
    strokeLine(ctx, wx, 305, wx + 38, 305, "#6b4423", 3);
  }
  if (alt.has("curtain")) {
    poly(ctx, [[136, 284], [155, 284], [146, 326], [136, 326]], "#c75146");
    poly(ctx, [[174, 284], [155, 284], [164, 326], [174, 326]], "#c75146");
  }
  roundRect(ctx, 182, 300, 30, 68, 12, "#4a3520");
  circle(ctx, 205, 336, 3.6, "#ffd68c");
  // Chimney and smoke — difference: three rings or one.
  roundRect(ctx, 238, 196, 22, 44, 4, "#7d6a5c");
  roundRect(ctx, 234, 190, 30, 12, 4, "#eef4fb");
  const rings = alt.has("smoke") ? 1 : 3;
  for (let i = 0; i < rings; i++) {
    ring(ctx, 252 + i * 13, 172 - i * 24, 9 + i * 4, "rgba(240,246,252,0.75)", 5);
  }

  // String lights between cabin and dome — difference: one bulb's colour.
  const p0 = [268, 252], p1 = [345, 282], p2 = [420, 250];
  curve(ctx, [p0, [306, 292], p1, [384, 290], p2], "#2c3a55", 2.5);
  const bulbCols = ["#ffd166", "#ff8a7a", "#7fd4a8", "#8ab6ff", "#f49ac1", "#ffd166", "#ff8a7a", "#7fd4a8"];
  for (let i = 0; i < 8; i++) {
    const u = (i + 0.5) / 8;
    const x = (1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * 345 + u * u * p2[0];
    const y = (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * 316 + u * u * p2[1];
    const c = i === 3 && alt.has("bulb") ? "#ffffff" : bulbCols[i];
    glowDot(ctx, x, y + 7, 4.5, c === "#ffffff" ? "rgba(255,255,255,0.9)" : "rgba(255,214,140,0.65)");
    circle(ctx, x, y + 7, 5, c);
  }

  // Snowman — difference: scarf colour.
  const sx = 452, sy = 368;
  ellipse(ctx, sx, sy + 34, 44, 9, "rgba(160,190,225,0.6)");
  circle(ctx, sx, sy + 12, 27, "#f7fbff");
  circle(ctx, sx, sy - 26, 19, "#ffffff");
  circle(ctx, sx - 6, sy - 30, 2.8, "#17394a");
  circle(ctx, sx + 6, sy - 30, 2.8, "#17394a");
  poly(ctx, [[sx, sy - 25], [sx + 20, sy - 21], [sx, sy - 18]], "#e87c2e");
  for (const dy of [2, 14, 26]) circle(ctx, sx, sy + dy, 3, "#33456e");
  roundRect(ctx, sx - 18, sy - 12, 36, 10, 5, alt.has("scarf") ? "#1e8a8a" : "#c75146");
  roundRect(ctx, sx + 8, sy - 4, 10, 26, 4, alt.has("scarf") ? "#177070" : "#a93f36");
  strokeLine(ctx, sx - 24, sy + 2, sx - 46, sy - 18, "#6b4423", 4);
  strokeLine(ctx, sx + 24, sy + 2, sx + 44, sy - 22, "#6b4423", 4);
  roundRect(ctx, sx - 15, sy - 52, 30, 9, 4, "#2c3a55");
  roundRect(ctx, sx - 11, sy - 70, 22, 20, 4, "#2c3a55");

  // Café cat on the porch — difference: present or gone.
  if (!alt.has("cat")) {
    const cx = 214, cy = 378;
    ellipse(ctx, cx, cy, 24, 13, "#3a3f4a");
    circle(ctx, cx + 22, cy - 10, 12, "#3a3f4a");
    poly(ctx, [[cx + 14, cy - 18], [cx + 17, cy - 28], [cx + 21, cy - 18]], "#3a3f4a");
    poly(ctx, [[cx + 24, cy - 18], [cx + 29, cy - 27], [cx + 31, cy - 16]], "#3a3f4a");
    circle(ctx, cx + 19, cy - 11, 2.4, "#ffd166");
    circle(ctx, cx + 27, cy - 11, 2.4, "#ffd166");
    curve(ctx, [[cx - 22, cy], [cx - 38, cy - 8], [cx - 34, cy - 26]], "#3a3f4a", 6);
    roundRect(ctx, cx + 12, cy - 2, 20, 5, 2, "#c75146");
  }
  // Sled and mugs table.
  curve(ctx, [[120, 402], [168, 402], [182, 390]], "#a93f36", 5);
  roundRect(ctx, 126, 388, 46, 8, 4, "#c75146");
  roundRect(ctx, 300, 386, 56, 8, 4, "#6b4423");
  strokeLine(ctx, 308, 394, 304, 416, "#6b4423", 5);
  strokeLine(ctx, 348, 394, 352, 416, "#6b4423", 5);
  roundRect(ctx, 310, 370, 16, 16, 4, "#c75146");
  roundRect(ctx, 334, 370, 16, 16, 4, "#2e7d8a");
  curve(ctx, [[318, 366], [314, 356], [320, 348]], "rgba(255,255,255,0.8)", 3);
  curve(ctx, [[342, 366], [338, 356], [344, 348]], "rgba(255,255,255,0.8)", 3);
}

/* ------------------------------------------------------------------ */
/* Scene 3 — The Desert Night Train (12 differences, hard)             */
/* ------------------------------------------------------------------ */

function paintDesertTrain(ctx, alt, t) {
  ctx.fillStyle = verticalGradient(ctx, PANEL_H, [
    [0, "#2b2350"], [0.5, "#7a3f63"], [0.78, "#d97b54"], [1, "#e8a05c"],
  ]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const rnd = seededRandom(31);
  for (let i = 0; i < 60; i++) {
    circle(ctx, rnd() * PANEL_W, rnd() * 150, rnd() * 1.6 + 0.6, `rgba(255,240,210,${0.35 + rnd() * 0.6})`);
  }
  circle(ctx, 496, 58, 24, "#f7ead0");
  circle(ctx, 486, 50, 5, "#e8d9b8");
  // Birds — difference: five or three.
  const birds = alt.has("birds") ? 3 : 5;
  for (let i = 0; i < birds; i++) {
    const x = 96 + i * 34, y = 66 + (i % 2) * 16;
    curve(ctx, [[x - 11, y], [x - 3, y - 6], [x, y]], "#2b2350", 3);
    curve(ctx, [[x, y], [x + 4, y - 6], [x + 12, y]], "#2b2350", 3);
  }
  // Mesas.
  poly(ctx, [[-10, 300], [30, 196], [150, 196], [186, 300]], "#8a4a4a");
  poly(ctx, [[30, 196], [150, 196], [158, 222], [22, 222]], "#a85a4a");
  poly(ctx, [[380, 300], [420, 176], [540, 176], [572, 300]], "#7c4048");
  poly(ctx, [[420, 176], [540, 176], [548, 204], [412, 204]], "#9c5248");
  poly(ctx, [[170, 300], [230, 232], [340, 232], [390, 300]], "#93504a");
  // Desert floor.
  poly(ctx, [[0, 318], [560, 306], [560, 440], [0, 440]], "#e0aa6e");
  const rnd2 = seededRandom(53);
  for (let i = 0; i < 34; i++) {
    ellipse(ctx, rnd2() * PANEL_W, 330 + rnd2() * 100, 6 + rnd2() * 14, 2.5 + rnd2() * 3, "rgba(190,130,80,0.45)");
  }

  // Station sign and clock — differences: clock hands, badge star.
  roundRect(ctx, 262, 150, 14, 118, "#5c3a1e");
  roundRect(ctx, 196, 104, 148, 44, 10, "#6b4423");
  roundRect(ctx, 203, 111, 134, 30, 7, "#f3dfba");
  label(ctx, "DUSK  HALT", 262, 127, 20, "#6b4423");
  if (!alt.has("sign-star")) star(ctx, 324, 126, 10, "#c75146", 5);
  circle(ctx, 270, 186, 27, "#f7ead0");
  ring(ctx, 270, 186, 27, "#5c3a1e", 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 270 + Math.cos(a) * 20, 186 + Math.sin(a) * 20, 2, "#6b4423");
  }
  if (alt.has("clock")) {
    strokeLine(ctx, 270, 186, 270, 168, "#17394a", 4);
    strokeLine(ctx, 270, 186, 284, 192, "#17394a", 4);
  } else {
    strokeLine(ctx, 270, 186, 258, 174, "#17394a", 4);
    strokeLine(ctx, 270, 186, 270, 202, "#17394a", 4);
  }
  circle(ctx, 270, 186, 3.5, "#c75146");

  // Water tower — difference: the painted level stripe.
  for (const dx of [-30, 30]) strokeLine(ctx, 478 + dx, 196, 478 + dx * 0.7, 300, "#5c3a1e", 7);
  strokeLine(ctx, 448, 240, 508, 268, "#5c3a1e", 5);
  strokeLine(ctx, 508, 240, 448, 268, "#5c3a1e", 5);
  roundRect(ctx, 432, 128, 92, 72, 12, "#8a6a45");
  poly(ctx, [[424, 132], [478, 96], [532, 132]], "#6b4423");
  for (let i = 0; i < 4; i++) strokeLine(ctx, 436, 146 + i * 16, 520, 146 + i * 16, "rgba(90,55,25,0.55)", 3);
  roundRect(ctx, 432, alt.has("tower-level") ? 168 : 140, 92, 10, 4, "#2e7d8a");
  label(ctx, "WATER", 478, 162, 13, "#f3dfba");

  // Tracks.
  strokeLine(ctx, 0, 356, 560, 344, "#7d6a5c", 5);
  strokeLine(ctx, 0, 372, 560, 360, "#7d6a5c", 5);
  for (let x = 8; x < 560; x += 34) {
    strokeLine(ctx, x, 352 - x * 0.02, x + 6, 374 - x * 0.02, "#6b4a2e", 7);
  }

  // Locomotive — difference: headlamp lit or dark.
  const ty = 262;
  ellipse(ctx, 128, 352, 104, 12, "rgba(0,0,0,0.2)");
  roundRect(ctx, 36, ty + 34, 196, 44, 10, "#2e4a5c");
  roundRect(ctx, 36, ty + 34, 196, 12, 6, "#c75146");
  roundRect(ctx, 52, ty - 6, 128, 46, 20, "#35607a");
  roundRect(ctx, 52, ty - 6, 128, 13, 6, "#2e7d8a");
  circle(ctx, 46, ty + 16, 17, "#d8b25c");
  circle(ctx, 46, ty + 16, 11, alt.has("headlamp") ? "#5c4a2b" : "#fff3cf");
  if (!alt.has("headlamp")) glowDot(ctx, 40, ty + 16, 12, "rgba(255,233,168,0.85)");
  roundRect(ctx, 84, ty - 40, 20, 38, 5, "#2c3a55");
  roundRect(ctx, 78, ty - 48, 32, 12, 5, "#2c3a55");
  for (let i = 0; i < 3; i++) {
    ring(ctx, 96 + i * 16, ty - 66 - i * 22, 10 + i * 5, "rgba(247,234,208,0.7)", 6);
  }
  roundRect(ctx, 182, ty - 34, 58, 72, 8, "#2e4a5c");
  poly(ctx, [[176, ty - 34], [211, ty - 56], [246, ty - 34]], "#c75146");
  roundRect(ctx, 194, ty - 22, 34, 32, 5, "#ffe9a8");
  circle(ctx, 211, ty - 8, 9, "#8a5a3a");
  ellipse(ctx, 211, ty + 8, 12, 7, "#7a3f63");
  poly(ctx, [[28, ty + 78], [6, ty + 96], [44, ty + 96]], "#8a6a45");
  for (const [wx, wr] of [[76, 24], [140, 24], [206, 19]]) {
    circle(ctx, wx, 338, wr, "#2c3a55");
    circle(ctx, wx, 338, wr * 0.45, "#d8b25c");
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI + 0.4;
      strokeLine(ctx, wx - Math.cos(a) * wr * 0.85, 338 - Math.sin(a) * wr * 0.85,
        wx + Math.cos(a) * wr * 0.85, 338 + Math.sin(a) * wr * 0.85, "#8a97ad", 4);
    }
  }

  // Passenger car — differences: stripe colour, a passenger's hat.
  roundRect(ctx, 254, ty - 26, 196, 104, 12, alt.has("car-stripe") ? "#5c7a4a" : "#7a3f63");
  roundRect(ctx, 254, ty - 26, 196, 16, 8, "#f3dfba");
  roundRect(ctx, 254, ty + 52, 196, 12, 5, "#d8b25c");
  for (let i = 0; i < 4; i++) {
    const wx = 272 + i * 46;
    roundRect(ctx, wx, ty - 2, 36, 44, 7, "#ffe9a8");
    glowDot(ctx, wx + 18, ty + 20, 6, "rgba(255,214,140,0.5)");
    circle(ctx, wx + 18, ty + 18, 10, ["#8a5a3a", "#c98a5e", "#6b4423", "#a9714b"][i]);
    ellipse(ctx, wx + 18, ty + 38, 13, 8, ["#2e7d8a", "#c75146", "#d8b25c", "#35607a"][i]);
    if (i === 1 && !alt.has("passenger-hat")) {
      ellipse(ctx, wx + 18, ty + 8, 15, 5, "#5c3a1e");
      roundRect(ctx, wx + 9, ty - 4, 18, 12, 4, "#6b4423");
    }
    if (i === 2) { circle(ctx, wx + 24, ty + 24, 5, "#f3dfba"); }
  }
  for (const wx of [292, 412]) {
    circle(ctx, wx, 340, 19, "#2c3a55");
    circle(ctx, wx, 340, 8, "#d8b25c");
  }
  label(ctx, "NIGHT  MAIL", 352, ty + 70, 14, "#f3dfba");

  // Platform lantern — difference: lit or dark.
  roundRect(ctx, 462, 286, 8, 62, "#2c3a55");
  roundRect(ctx, 450, 252, 32, 38, 8, "#2c3a55");
  roundRect(ctx, 456, 258, 20, 26, 5, alt.has("lantern") ? "#4a4038" : "#ffe9a8");
  if (!alt.has("lantern")) glowDot(ctx, 466, 271, 10, "rgba(255,214,140,0.8)");
  poly(ctx, [[446, 254], [466, 238], [486, 254]], "#2c3a55");

  // Suitcases on the platform — difference: top case colour.
  roundRect(ctx, 176, 392, 64, 34, 7, "#8a5a33");
  roundRect(ctx, 188, 362, 48, 32, 7, alt.has("suitcase") ? "#2e7d8a" : "#c75146");
  strokeLine(ctx, 200, 362, 200, 394, "#f3dfba", 4);
  strokeLine(ctx, 224, 362, 224, 394, "#f3dfba", 4);
  curve(ctx, [[200, 362], [212, 350], [224, 362]], "#5c3a1e", 4);
  roundRect(ctx, 246, 400, 40, 26, 6, "#d8b25c");

  // Cactus with a flower — difference: the bloom.
  const cactus = (x, y, s, flower) => {
    roundRect(ctx, x - 11 * s, y - 96 * s, 22 * s, 96 * s, 11 * s, "#2a7d4f");
    roundRect(ctx, x - 34 * s, y - 66 * s, 13 * s, 34 * s, 6 * s, "#2a7d4f");
    roundRect(ctx, x - 34 * s, y - 40 * s, 26 * s, 12 * s, 6 * s, "#2a7d4f");
    roundRect(ctx, x + 22 * s, y - 80 * s, 13 * s, 40 * s, 6 * s, "#2a7d4f");
    roundRect(ctx, x + 8 * s, y - 52 * s, 26 * s, 12 * s, 6 * s, "#2a7d4f");
    for (let i = 0; i < 5; i++) circle(ctx, x, y - (18 + i * 18) * s, 2 * s, "#7fd4a8");
    if (flower) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ellipse(ctx, x + Math.cos(a) * 9 * s, y - 100 * s + Math.sin(a) * 9 * s, 7 * s, 5 * s, "#f473b8", a);
      }
      circle(ctx, x, y - 100 * s, 5 * s, "#ffd166");
    }
  };
  cactus(516, 424, 1, !alt.has("cactus-flower"));
  cactus(40, 428, 0.62, true);

  // Coyote watching from the rocks — difference: present or gone.
  if (!alt.has("coyote")) {
    const cx = 92, cy = 398;
    ellipse(ctx, cx, cy, 30, 15, "#9c7a52");
    circle(ctx, cx + 30, cy - 14, 13, "#9c7a52");
    poly(ctx, [[cx + 22, cy - 22], [cx + 25, cy - 36], [cx + 31, cy - 23]], "#9c7a52");
    poly(ctx, [[cx + 34, cy - 23], [cx + 39, cy - 35], [cx + 42, cy - 21]], "#9c7a52");
    ellipse(ctx, cx + 43, cy - 8, 9, 6, "#c9a876");
    circle(ctx, cx + 50, cy - 10, 3, "#2b2350");
    circle(ctx, cx + 33, cy - 16, 2.8, "#2b2350");
    curve(ctx, [[cx - 28, cy - 4], [cx - 48, cy + 2], [cx - 54, cy + 16]], "#8a6a45", 9);
    for (const dx of [-18, -8, 14, 24]) strokeLine(ctx, cx + dx, cy + 10, cx + dx, cy + 30, "#8a6a45", 6);
  }
  // Tumbleweed — difference: rolled away.
  if (!alt.has("tumbleweed")) {
    const wx = 356, wy = 408;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      curve(ctx, [[wx, wy], [wx + Math.cos(a) * 16, wy + Math.sin(a) * 13],
        [wx + Math.cos(a + 0.9) * 20, wy + Math.sin(a + 0.9) * 16]], "#b98d55", 2.6);
    }
    ring(ctx, wx, wy, 19, "rgba(160,120,70,0.7)", 2.5);
  }
}

/* ------------------------------------------------------------------ */

export const SCENES = [
  {
    id: "tidepool",
    title: "The Tidepool Post Office",
    subtitle: "Scene 1 · gentle waters",
    time: 150,
    hints: 3,
    paint: paintTidepool,
    differences: [
      { id: "lead-fish", x: 118, y: 92, r: 42, label: "The lead fish changed colour" },
      { id: "jellyfish", x: 478, y: 100, r: 44, label: "The jellyfish turned blue" },
      { id: "porthole", x: 252, y: 214, r: 38, label: "The porthole lamp went out" },
      { id: "sign-arrow", x: 398, y: 163, r: 30, label: "The sign arrow flipped" },
      { id: "mail-flag", x: 466, y: 286, r: 36, label: "The mailbox flag dropped" },
      { id: "turtle-cap", x: 222, y: 312, r: 36, label: "The postman lost his cap" },
      { id: "stamp", x: 372, y: 326, r: 30, label: "The parcel stamp changed" },
      { id: "starfish", x: 96, y: 398, r: 34, label: "A starfish wandered off" },
    ],
  },
  {
    id: "observatory",
    title: "The Alpine Observatory Café",
    subtitle: "Scene 2 · cocoa and constellations",
    time: 180,
    hints: 3,
    paint: paintObservatory,
    differences: [
      { id: "moon", x: 78, y: 72, r: 42, label: "The moon filled in" },
      { id: "constellation", x: 488, y: 62, r: 34, label: "A constellation star faded" },
      { id: "smoke", x: 262, y: 140, r: 40, label: "Two smoke rings vanished" },
      { id: "telescope-band", x: 323, y: 179, r: 40, label: "The telescope band turned red" },
      { id: "owl", x: 96, y: 272, r: 34, label: "The owl flew away" },
      { id: "bulb", x: 335, y: 290, r: 30, label: "One string bulb went white" },
      { id: "curtain", x: 155, y: 305, r: 36, label: "Red curtains appeared" },
      { id: "wreath", x: 345, y: 326, r: 30, label: "The door wreath is missing" },
      { id: "scarf", x: 452, y: 350, r: 38, label: "The snowman's scarf changed" },
      { id: "cat", x: 214, y: 372, r: 40, label: "The café cat slipped away" },
    ],
  },
  {
    id: "desert-train",
    title: "The Desert Night Train",
    subtitle: "Scene 3 · last mail to Dusk Halt",
    time: 210,
    hints: 2,
    paint: paintDesertTrain,
    differences: [
      { id: "birds", x: 150, y: 74, r: 46, label: "Two birds left the flock" },
      { id: "sign-star", x: 324, y: 126, r: 28, label: "The sign lost its star" },
      { id: "clock", x: 270, y: 186, r: 36, label: "The station clock jumped" },
      { id: "tower-level", x: 478, y: 152, r: 44, label: "The water level dropped" },
      { id: "headlamp", x: 46, y: 278, r: 34, label: "The headlamp went dark" },
      { id: "passenger-hat", x: 336, y: 262, r: 36, label: "A passenger lost her hat" },
      { id: "car-stripe", x: 438, y: 322, r: 42, label: "The mail car changed colour" },
      { id: "lantern", x: 466, y: 271, r: 34, label: "The platform lantern died" },
      { id: "suitcase", x: 212, y: 378, r: 38, label: "The top suitcase changed" },
      { id: "coyote", x: 92, y: 392, r: 46, label: "The coyote slipped away" },
      { id: "tumbleweed", x: 356, y: 408, r: 34, label: "The tumbleweed rolled off" },
      { id: "cactus-flower", x: 516, y: 324, r: 34, label: "The cactus bloom vanished" },
    ],
  },
];
