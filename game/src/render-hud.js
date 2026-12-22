// Heads-up display, rebuilt for one-glance reading: title, gravity and the
// landlord's bells up top; message, next goal, the twenty-slot inventory,
// four mode chips and twelve goal pips along the bottom. Nothing covers
// the room: the fall choice is two priced bars at the room's foot, so the
// door, its three locks and the painting stay visible while you decide.
import { MODES, GRAVITIES, PALETTE as P, TITLE, TAGLINE, BELL_LIMIT } from "./config.js";
import { TOOLS } from "./tools.js";
import { GOALS } from "./goals.js";
import { goalIndex, fallOptions } from "./state.js";

export const MODE_BUTTONS = MODES.map((m, i) => ({ ...m, x: 824 + i * 110, y: 644, w: 104, h: 30 }));
export const HINT_BUTTON = { x: 1170, y: 10, w: 86, h: 46 };
export const INV_SLOTS = TOOLS.map((t, i) => ({ tool: t, x: 24 + i * 39.5, y: 660, w: 36, h: 52 }));
export const FALL_BUTTONS = [0, 1].map((i) => ({ i, x: 36 + i * 612, y: 478, w: 596, h: 106 }));

function text(c, s, x, y, size, color, align = "left", bold = true) {
  c.fillStyle = color; c.font = `${bold ? "bold " : ""}${size}px Georgia, serif`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y);
}
export function drawBells(c, state, x, y) {
  text(c, "BELLS", x - 108, y + 8, 13, state.bells >= 5 ? P.red : "#cbbce8", "center");
  for (let i = 0; i < BELL_LIMIT; i++) {
    const bx = x - 68 + i * 23;
    const rung = i < state.bells;
    c.fillStyle = rung ? (state.bellFlash > 0 ? "#fff" : P.red) : "#46356f";
    c.beginPath(); c.arc(bx, y + 8, 10, Math.PI, 0); c.fill();
    c.fillRect(bx - 11, y + 8, 22, 4);
    c.beginPath(); c.arc(bx, y + 17, 3.6, 0, 7); c.fill();
  }
  text(c, `${state.bells}/${BELL_LIMIT}`, x + 98, y + 8, 18, state.bells >= 5 ? P.red : P.cream, "center");
}
export function drawTopBar(c, state) {
  c.fillStyle = "#1d1533"; c.fillRect(0, 0, 1280, 68);
  text(c, TITLE, 24, 22, 26, P.amber);
  text(c, TAGLINE, 24, 50, 14.5, P.cream, "left", false);
  const gv = GRAVITIES[state.gravity];
  c.fillStyle = P.amber; c.fillRect(372, 8, 132, 52);
  text(c, "GRAVITY", 438, 21, 12, "#5c3a17", "center");
  text(c, `${gv.arrow} ${gv.name}`, 438, 44, 21, "#241203", "center");
  const locks = state.locksOpen.filter(Boolean).length;
  text(c, `LOCKS ${locks}/3 · GOALS ${state.goalsDone.size}/12 · TOOLS ${state.inventory.length}/20`,
    752, 20, 17, P.teal, "center");
  text(c, "3 locks × 4 gravities × 30 hotspots × 20 tools × 12 goals × 4 modes",
    752, 48, 13.5, "#cbbce8", "center", false);
  drawBells(c, state, 1046, 26);
  c.fillStyle = "#33265a"; c.fillRect(HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h);
  text(c, "HINT (H)", HINT_BUTTON.x + 43, 34, 16, P.cream, "center");
}
export function drawBottomBar(c, state) {
  c.fillStyle = "#1d1533"; c.fillRect(0, 596, 1280, 124);
  c.fillStyle = "#2b2144"; c.fillRect(24, 602, 764, 38);
  wrapText(c, state.message, 36, 621, 740, 16, P.cream);
  const gi = goalIndex(state);
  c.fillStyle = "#173d36"; c.fillRect(800, 602, 456, 38);
  const SHORT = ["count the painting","chalk + glove","LOCK 1 keypad 417","CHOOSE THE FALL","catch the crank","moths → rug fringe","fit crank, dial ☾-🦋-★","open LOCK 2, choose fall","iron key falls","oil LOCK 3, vertical key","stay under 7 bells","LOCK 3: walk out"];
  text(c, gi >= GOALS.length ? "✓ ESCAPED — 12/12 GOALS" : `▶ NEXT GOAL ${gi + 1}/12: ${SHORT[gi]}`,
    812, 621, 15, "#8ff5d2");
  text(c, "INVENTORY — 20 named tools · click a tool, then where to use it · G = bell rope (roll, +1 bell)",
    24, 650, 13, P.amber);
  for (const slot of INV_SLOTS) {
    const have = state.inventory.includes(slot.tool.id);
    const sel = state.selected === slot.tool.id;
    c.fillStyle = sel ? P.amber : have ? "#3d2c63" : "#241b3f";
    c.fillRect(slot.x, slot.y, slot.w, slot.h);
    c.strokeStyle = sel ? "#fff" : "#55467f"; c.lineWidth = sel ? 3 : 1;
    c.strokeRect(slot.x, slot.y, slot.w, slot.h);
    text(c, have ? slot.tool.icon : "?", slot.x + 18, slot.y + 18, 19,
      have ? P.cream : "#55467f", "center");
    text(c, have ? slot.tool.name.split(" ").slice(-1)[0] : "—", slot.x + 18, slot.y + 41, have && slot.tool.name.length > 10 ? 7.5 : 9,
      have ? P.cream : "#55467f", "center");
  }
  for (const b of MODE_BUTTONS) {
    const active = state.mode === b.id;
    c.fillStyle = active ? P.amber : "#33265a"; c.fillRect(b.x, b.y, b.w, b.h);
    text(c, b.name, b.x + b.w / 2, b.y + 16, 12.5, active ? "#241203" : P.cream, "center");
  }
  text(c, "12 GOALS", 824, 694, 12.5, P.amber);
  GOALS.forEach((g, i) => {
    const x = 896 + i * 30, doneGoal = state.goalsDone.has(g.id), isNext = i === gi;
    c.fillStyle = doneGoal ? P.green : isNext ? P.amber : "#3d2c63";
    c.beginPath(); c.arc(x, 694, 12, 0, 7); c.fill();
    text(c, doneGoal ? "✓" : String(i + 1), x, 695, 11.5, doneGoal || isNext ? "#171126" : "#cbbce8", "center");
  });
}
function wrapText(c, s, x, y, maxW, size, color) {
  c.font = `${size}px Georgia, serif`;
  const words = s.split(" "); const lines = []; let line = "";
  for (const w of words) {
    if (c.measureText(line + " " + w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + " " + w : w;
  }
  lines.push(line);
  lines.slice(0, 2).forEach((l, i) => text(c, l, x, y + (i - (Math.min(lines.length, 2) - 1) / 2) * 19, size, color, "left", false));
}
export function drawBanner(c, state) {
  if (state.bannerT <= 0 || !state.banner) return;
  const w = Math.min(1220, 80 + state.banner.length * 14.5);
  c.fillStyle = "rgba(23,17,38,0.95)"; c.fillRect(640 - w / 2, 78, w, 52);
  c.strokeStyle = P.amber; c.lineWidth = 3; c.strokeRect(640 - w / 2, 78, w, 52);
  text(c, state.banner, 640, 105, 25, P.amber, "center");
}
export const KEYPAD_KEYS = [];
"123456789C0✓".split("").forEach((d, i) =>
  KEYPAD_KEYS.push({ d, x: 556 + (i % 3) * 62, y: 330 + Math.floor(i / 3) * 58, w: 54, h: 50 }));
export const DIAL_WHEELS = [0, 1, 2].map((i) => ({ i, x: 500 + i * 104, y: 330, w: 92, h: 92 }));
export const DIAL_TURN = { x: 556, y: 446, w: 168, h: 52 };
export function drawFallChoice(c, state) {
  const opts = fallOptions(state);
  opts.forEach((o, i) => {
    const b = FALL_BUTTONS[i];
    const greedy = o.mood === "GREEDY";
    c.fillStyle = greedy ? "rgba(74,36,54,0.97)" : "rgba(23,61,54,0.97)";
    c.fillRect(b.x, b.y, b.w, b.h);
    c.strokeStyle = greedy ? P.red : P.teal; c.lineWidth = 4; c.strokeRect(b.x, b.y, b.w, b.h);
    text(c, `${o.label} — ${greedy ? "GREEDY · +1 BELL 🔔" : "SAFE · NO BELL"}`,
      b.x + b.w / 2, b.y + 28, 26, P.cream, "center");
    text(c, `breaks: ${o.breaks}`, b.x + b.w / 2, b.y + 60, 16.5, P.cream, "center", false);
    const frees = o.frees.length ? o.frees.join(" · ") + (o.freesMore ? ` +${o.freesMore} more` : "") : "nothing new";
    text(c, `frees: ${frees}   (click or press ${i + 1})`, b.x + b.w / 2, b.y + 86, 15.5, P.amber, "center", false);
  });
}
export function drawPanels(c, state) {
  if (!state.panel) return;
  if (state.panel === "fall") { drawFallChoice(c, state); return; }
  c.fillStyle = "rgba(13,10,24,0.45)"; c.fillRect(0, 68, 1280, 528);
  if (state.panel === "keypad") {
    c.fillStyle = "#241b3f"; c.fillRect(516, 196, 248, 404);
    c.strokeStyle = P.teal; c.lineWidth = 3; c.strokeRect(516, 196, 248, 404);
    text(c, "LOCK 1 · KEYPAD", 640, 224, 22, P.teal, "center");
    text(c, "moths · moon · stars · wrong = +1 bell", 640, 252, 14.5, P.cream, "center", false);
    c.fillStyle = "#0d2a24"; c.fillRect(556, 272, 168, 44);
    text(c, state.keypadEntry.padEnd(3, "·").split("").join("  "), 640, 295, 30, "#8ff5d2", "center");
    for (const k of KEYPAD_KEYS) {
      c.fillStyle = "#3d2c63"; c.fillRect(k.x, k.y, k.w, k.h);
      text(c, k.d, k.x + 27, k.y + 26, 24, P.cream, "center");
    }
    text(c, "Esc closes · opening makes you choose the fall", 640, 580, 14, P.amber, "center");
  } else {
    c.fillStyle = "#241b3f"; c.fillRect(452, 196, 376, 404);
    c.strokeStyle = P.amber; c.lineWidth = 3; c.strokeRect(452, 196, 376, 404);
    text(c, "LOCK 2 · DIAL WHEEL", 640, 224, 22, P.amber, "center");
    text(c, state.crankFitted ? "click wheels · rug fringe order · wrong turn = +1 bell" : "no crank fitted — wheels are stuck",
      640, 252, 14.5, P.cream, "center", false);
    const icons = { MOON: "☾", MOTH: "🦋", STAR: "★", KEY: "🗝" };
    for (const w of DIAL_WHEELS) {
      c.fillStyle = "#171126"; c.beginPath();
      c.arc(w.x + 46, w.y + 46, 46, 0, 7); c.fill();
      c.strokeStyle = P.amber; c.lineWidth = 4; c.stroke();
      text(c, icons[state.dial[w.i]], w.x + 46, w.y + 38, 34, P.cream, "center");
      text(c, state.dial[w.i], w.x + 46, w.y + 70, 15, P.teal, "center");
    }
    c.fillStyle = state.dial.join() === "MOON,MOTH,STAR" ? P.green : "#55467f";
    c.fillRect(DIAL_TURN.x, DIAL_TURN.y, DIAL_TURN.w, DIAL_TURN.h);
    text(c, "TURN ⚙", 640, DIAL_TURN.y + 27, 22, "#171126", "center");
    text(c, "opening makes you choose the fall", 640, 540, 15, P.amber, "center");
    text(c, "Esc closes", 640, 568, 13, "#9a8bb8", "center", false);
  }
}
export function gravityLabel(state) {
  const g = GRAVITIES[state.gravity];
  return `${g.arrow} ${g.name}`;
}
