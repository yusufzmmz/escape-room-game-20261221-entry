// Heads-up display: four modes, the landlord's seven bells, lock/goal/
// tool counts, the twelve-goal journal, the twenty-slot inventory, the
// message line, and the keypad, dial and fall-choice panels. The fall
// panel prices both falls before you commit: mood, bells, what breaks,
// what it frees.
import { MODES, GRAVITIES, PALETTE as P, TITLE, TAGLINE, BELL_LIMIT } from "./config.js";
import { TOOLS } from "./tools.js";
import { GOALS } from "./goals.js";
import { goalIndex, fallOptions } from "./state.js";

const SHORT_GOALS = ["count painting", "chalk + glove", "LOCK 1 keypad", "CHOOSE THE FALL",
  "catch crank", "follow moths → rug", "dial ☾🦋★", "LOCK 2: choose fall",
  "iron key falls", "oil + vertical key", "under 7 bells", "LOCK 3: walk out"];
export const MODE_BUTTONS = MODES.map((m, i) => ({ ...m, x: 404 + i * 118, y: 10, w: 112, h: 44 }));
export const HINT_BUTTON = { x: 1170, y: 10, w: 86, h: 44 };
export const INV_SLOTS = TOOLS.map((t, i) => ({ tool: t, x: 24 + i * 39.5, y: 652, w: 36, h: 52 }));
export const FALL_BUTTONS = [0, 1].map((i) => ({ i, x: 240 + i * 420, y: 404, w: 400, h: 168 }));

function text(c, s, x, y, size, color, align = "left", bold = true) {
  c.fillStyle = color; c.font = `${bold ? "bold " : ""}${size}px Georgia, serif`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y);
}
export function drawBells(c, state, x, y) {
  text(c, "BELLS", x - 104, y + 8, 12, state.bells >= 5 ? P.red : "#b9a8d9", "center");
  for (let i = 0; i < BELL_LIMIT; i++) {
    const bx = x - 66 + i * 22;
    const rung = i < state.bells;
    c.fillStyle = rung ? (state.bellFlash > 0 ? "#fff" : P.red) : "#3d2c63";
    c.beginPath(); c.arc(bx, y + 8, 9, Math.PI, 0); c.fill();
    c.fillRect(bx - 10, y + 8, 20, 4);
    c.beginPath(); c.arc(bx, y + 16, 3.4, 0, 7); c.fill();
  }
  text(c, `${state.bells}/${BELL_LIMIT}`, x + 92, y + 8, 16, state.bells >= 5 ? P.red : P.cream, "center");
}
export function drawTopBar(c, state) {
  c.fillStyle = "#1d1533"; c.fillRect(0, 0, 1280, 68);
  text(c, TITLE, 24, 22, 23, P.amber);
  text(c, TAGLINE, 24, 50, 13.5, P.cream, "left", false);
  const gv = GRAVITIES[state.gravity];
  c.fillStyle = P.amber; c.fillRect(300, 10, 96, 44);
  text(c, "GRAVITY", 348, 22, 11, "#5c3a17", "center");
  text(c, `${gv.arrow} ${gv.name}`, 348, 42, 17, "#241203", "center");
  for (const b of MODE_BUTTONS) {
    const active = state.mode === b.id;
    c.fillStyle = active ? P.amber : "#33265a"; c.fillRect(b.x, b.y, b.w, b.h);
    text(c, b.name, b.x + b.w / 2, b.y + 16, 13.5, active ? "#241203" : P.cream, "center");
    text(c, b.note, b.x + b.w / 2, b.y + 34, 10.5, active ? "#5c3a17" : "#b9a8d9", "center", false);
  }
  const locks = state.locksOpen.filter(Boolean).length;
  const mm = String(Math.floor(state.seconds / 60)).padStart(2, "0");
  const ss = String(Math.floor(state.seconds % 60)).padStart(2, "0");
  text(c, `LOCKS ${locks}/3 · GOALS ${state.goalsDone.size}/12 · TOOLS ${state.inventory.length}/20`, 1014, 18, 14.5, P.teal, "center");
  drawBells(c, state, 1006, 42);
  c.fillStyle = "#33265a"; c.fillRect(HINT_BUTTON.x, HINT_BUTTON.y, HINT_BUTTON.w, HINT_BUTTON.h);
  text(c, "HINT (H)", HINT_BUTTON.x + 43, 32, 15, P.cream, "center");
}
export function drawBottomBar(c, state) {
  c.fillStyle = "#1d1533"; c.fillRect(0, 596, 1280, 124);
  c.fillStyle = "#2b2144"; c.fillRect(24, 602, 780, 38);
  wrapText(c, state.message, 36, 621, 756, 15.5, P.cream);
  text(c, "JOURNAL — 12 chained goals · moths land on the next clue", 820, 608, 13.5, P.amber);
  SHORT_GOALS.forEach((s, i) => {
    const doneGoal = state.goalsDone.has(GOALS[i].id);
    const isNext = i === goalIndex(state);
    const x = 820 + (i % 2) * 228, y = 628 + Math.floor(i / 2) * 15.5;
    text(c, `${doneGoal ? "✓" : isNext ? "▶" : "·"} ${s}`, x, y, 12,
      doneGoal ? P.green : isNext ? P.amber : "#9a8bb8");
  });
  text(c, "INVENTORY 20 tools — click a tool, then where to use it · G = pull bell rope (roll, +1 bell)", 24, 644, 12.5, P.amber);
  for (const slot of INV_SLOTS) {
    const have = state.inventory.includes(slot.tool.id);
    const sel = state.selected === slot.tool.id;
    c.fillStyle = sel ? P.amber : have ? "#3d2c63" : "#241b3f";
    c.fillRect(slot.x, slot.y, slot.w, slot.h);
    c.strokeStyle = sel ? "#fff" : "#55467f"; c.lineWidth = sel ? 3 : 1;
    c.strokeRect(slot.x, slot.y, slot.w, slot.h);
    text(c, have ? slot.tool.icon : "?", slot.x + 18, slot.y + 17, 18,
      have ? P.cream : "#55467f", "center");
    text(c, have ? slot.tool.name.split(" ").slice(-1)[0] : "—", slot.x + 18, slot.y + 40, 8.5,
      have ? P.cream : "#55467f", "center");
  }
}
function wrapText(c, s, x, y, maxW, size, color) {
  c.font = `${size}px Georgia, serif`;
  const words = s.split(" "); const lines = []; let line = "";
  for (const w of words) {
    if (c.measureText(line + " " + w).width > maxW && line) { lines.push(line); line = w; }
    else line = line ? line + " " + w : w;
  }
  lines.push(line);
  lines.slice(0, 2).forEach((l, i) => text(c, l, x, y + (i - (Math.min(lines.length, 2) - 1) / 2) * 18, size, color, "left", false));
}
export function drawBanner(c, state) {
  if (state.bannerT <= 0 || !state.banner || state.panel === "fall") return;
  const w = Math.min(1180, 70 + state.banner.length * 13.5);
  c.fillStyle = "rgba(23,17,38,0.94)"; c.fillRect(640 - w / 2, 84, w, 48);
  c.strokeStyle = P.amber; c.lineWidth = 3; c.strokeRect(640 - w / 2, 84, w, 48);
  text(c, state.banner, 640, 109, 23, P.amber, "center");
}
export const KEYPAD_KEYS = [];
"123456789C0✓".split("").forEach((d, i) =>
  KEYPAD_KEYS.push({ d, x: 556 + (i % 3) * 62, y: 330 + Math.floor(i / 3) * 58, w: 54, h: 50 }));
export const DIAL_WHEELS = [0, 1, 2].map((i) => ({ i, x: 500 + i * 104, y: 330, w: 92, h: 92 }));
export const DIAL_TURN = { x: 556, y: 446, w: 168, h: 52 };
export function drawFallChoice(c, state) {
  const opts = fallOptions(state);
  c.fillStyle = "rgba(13,10,24,0.55)"; c.fillRect(0, 68, 1280, 528);
  c.fillStyle = "rgba(23,17,38,0.96)"; c.fillRect(220, 300, 840, 292);
  c.strokeStyle = P.amber; c.lineWidth = 3; c.strokeRect(220, 300, 840, 292);
  text(c, `LOCK ${state.pendingFall} OPEN — WHICH WAY DOES THE ROOM FALL?`, 640, 332, 26, P.amber, "center");
  text(c, "you choose · each fall frees different tools · greedy falls toll the landlord's bell", 640, 362, 15, P.cream, "center", false);
  opts.forEach((o, i) => {
    const b = FALL_BUTTONS[i];
    const greedy = o.mood === "GREEDY";
    c.fillStyle = greedy ? "#4a2436" : "#173d36"; c.fillRect(b.x, b.y, b.w, b.h);
    c.strokeStyle = greedy ? P.red : P.teal; c.lineWidth = 3; c.strokeRect(b.x, b.y, b.w, b.h);
    text(c, o.label, b.x + b.w / 2, b.y + 30, 27, P.cream, "center");
    text(c, greedy ? "GREEDY · +1 BELL 🔔" : "SAFE · NO BELL", b.x + b.w / 2, b.y + 62, 17,
      greedy ? "#ffb0a0" : "#8ff5d2", "center");
    text(c, `breaks: ${o.breaks}`, b.x + b.w / 2, b.y + 92, 15, P.cream, "center", false);
    const frees = o.frees.length ? o.frees.join(" · ") + (o.freesMore ? ` +${o.freesMore} more` : "") : "nothing new";
    text(c, `frees: ${frees}`, b.x + b.w / 2, b.y + 118, 14.5, P.amber, "center", false);
    text(c, i === 0 ? "click or press 1" : "click or press 2", b.x + b.w / 2, b.y + 146, 13, "#b9a8d9", "center", false);
  });
}
export function drawPanels(c, state) {
  if (!state.panel) return;
  if (state.panel === "fall") { drawFallChoice(c, state); return; }
  c.fillStyle = "rgba(13,10,24,0.62)"; c.fillRect(0, 68, 1280, 528);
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
