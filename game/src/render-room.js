// Drawing the one room. Furniture is bolted; everything loose — books, the
// plant, crates, the marmot — piles against whichever wall gravity chose,
// so a screenshot alone shows which way is down and what the last lock did.
import { ROOM, GRAVITIES, PALETTE as P } from "./config.js";
import { HOTSPOTS } from "./hotspots.js";

function box(c, x, y, w, h, fill, stroke) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.strokeRect(x, y, w, h); }
}
function label(c, text, x, y, size = 15, color = P.cream, align = "center") {
  c.fillStyle = color; c.font = `bold ${size}px Georgia, serif`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillText(text, x, y);
}
export function drawRoomShell(c, state) {
  box(c, 0, 0, 1280, 720, P.ink);
  box(c, ROOM.x, ROOM.y, ROOM.w, ROOM.h, P.wall, "#0d0a18");
  // wallpaper stripes + wainscot
  c.fillStyle = "rgba(255,255,255,0.045)";
  for (let x = ROOM.x + 40; x < ROOM.x + ROOM.w; x += 80) c.fillRect(x, ROOM.y, 34, ROOM.h);
  // the gravity floor glows amber: this wall is down
  const g = state.gravity, t = 26;
  c.fillStyle = "rgba(255,184,77,0.85)";
  if (g === 0) c.fillRect(ROOM.x, ROOM.y + ROOM.h - t, ROOM.w, t);
  if (g === 1) c.fillRect(ROOM.x, ROOM.y, t, ROOM.h);
  if (g === 2) c.fillRect(ROOM.x, ROOM.y, ROOM.w, t);
  if (g === 3) c.fillRect(ROOM.x + ROOM.w - t, ROOM.y, t, ROOM.h);
  // floorboards on the true floor
  c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 2;
  for (let x = ROOM.x + 60; x < ROOM.x + ROOM.w; x += 60) {
    c.beginPath(); c.moveTo(x, ROOM.y + ROOM.h - 46); c.lineTo(x - 18, ROOM.y + ROOM.h); c.stroke();
  }
  box(c, ROOM.x, ROOM.y + ROOM.h - 48, ROOM.w, 48, "rgba(74,47,34,0.55)");
}
export function drawPaintingClue(c, state) {
  const s = HOTSPOTS[0];
  box(c, s.x - 8, s.y - 8, s.w + 16, s.h + 16, "#8a5a2b", "#5c3a17");
  const grad = c.createLinearGradient(0, s.y, 0, s.y + s.h);
  grad.addColorStop(0, "#1d2b53"); grad.addColorStop(1, "#3a2a5e");
  box(c, s.x, s.y, s.w, s.h, grad);
  // ONE moon
  c.fillStyle = "#f7e7b4"; c.beginPath(); c.arc(s.x + 178, s.y + 42, 24, 0, 7); c.fill();
  c.fillStyle = "#26335e"; c.beginPath(); c.arc(s.x + 190, s.y + 34, 20, 0, 7); c.fill();
  // SEVEN stars
  c.fillStyle = "#fff3c4"; c.font = "20px Georgia"; c.textAlign = "center";
  [[36, 34], [78, 22], [118, 40], [52, 66], [140, 70], [96, 84], [205, 92]]
    .forEach(([x, y]) => c.fillText("★", s.x + x, s.y + y));
  // FOUR moths, wings up, watching
  [[52, 118], [112, 132], [168, 116], [205, 140]].forEach(([x, y]) => drawMoth(c, s.x + x, s.y + y));
  label(c, "count what watches you", s.x + s.w / 2, s.y + s.h - 14, 16, P.amber);
  if (state.goalsDone.has("painting"))
    label(c, "4 moths · 1 moon · 7 stars", s.x + s.w / 2, s.y - 22, 17, P.teal);
}
function drawMoth(c, x, y) {
  c.fillStyle = "#e8dcc0";
  c.beginPath(); c.ellipse(x - 13, y - 6, 14, 8, -0.6, 0, 7); c.fill();
  c.beginPath(); c.ellipse(x + 13, y - 6, 14, 8, 0.6, 0, 7); c.fill();
  c.fillStyle = "#6b543a"; c.beginPath(); c.ellipse(x, y + 2, 5, 13, 0, 0, 7); c.fill();
  c.fillStyle = "#171126";
  c.beginPath(); c.arc(x - 3, y - 9, 2.4, 0, 7); c.arc(x + 3, y - 9, 2.4, 0, 7); c.fill();
}
export function drawFurniture(c, state) {
  const g = state.gravity;
  // bookshelf + books (books pile on the gravity wall once it is not DOWN)
  box(c, 56, 140, 184, 330, "#5c3a17", "#3c2510");
  const bookColors = ["#b54434", "#2e6f6a", "#c98a2d", "#5b4b9e", "#7a9e43", "#94476b"];
  for (let shelf = 0; shelf < 4; shelf++) {
    box(c, 64, 212 + shelf * 78, 168, 10, "#3c2510");
    for (let i = 0; i < 9; i++) {
      const lean = g === 0 ? 0 : (g === 1 ? -14 : g === 2 ? 8 : 14);
      box(c, 70 + i * 18 + (shelf % 2) * 4, 156 + shelf * 78 + Math.abs(lean) / 3,
        14, 56 - Math.abs(lean) / 2, bookColors[(i + shelf * 3) % 6]);
    }
  }
  label(c, "BOOKSHELF", 148, 492, 14, P.amber);
  if (g !== 0) drawFallenPile(c, state, "books");
  // desk + drawer
  box(c, 330, 438, 270, 22, "#7a4a21", "#4c2c10");
  box(c, 344, 460, 26, 96, "#5c3a17"); box(c, 560, 460, 26, 96, "#5c3a17");
  box(c, 470, 462, 110, 44, g === 0 ? "#8a5a2b" : "#6e4520", "#3c2510");
  label(c, "DESK DRAWER", 525, 484, 13, P.cream);
  label(c, "✎ chalk", 402, 424, 15, P.teal);
  // rug with fringe order
  box(c, 360, 548, 340, 40, "#6e2f4f", "#451c31");
  c.fillStyle = P.amber; c.font = "bold 15px Georgia"; c.textAlign = "center";
  c.fillText("☾ MOON – 🦋 MOTH – ★ STAR  (fringe, read sideways)", 530, 569);
  // window with the one moon
  c.fillStyle = "#16224a"; c.beginPath(); c.arc(734, 194, 84, 0, 7); c.fill();
  c.strokeStyle = "#8a5a2b"; c.lineWidth = 10; c.stroke();
  c.fillStyle = "#f7e7b4"; c.beginPath(); c.arc(762, 162, 30, 0, 7); c.fill();
  c.strokeStyle = "rgba(245,230,200,.5)"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(734, 110); c.lineTo(734, 278); c.moveTo(650, 194); c.lineTo(818, 194); c.stroke();
  // clock, hands point at gravity
  c.fillStyle = P.paper; c.beginPath(); c.arc(902, 160, 46, 0, 7); c.fill();
  c.strokeStyle = "#5c3a17"; c.lineWidth = 7; c.stroke();
  const gv = GRAVITIES[g];
  c.strokeStyle = P.red; c.lineWidth = 6; c.beginPath();
  c.moveTo(902, 160); c.lineTo(902 + gv.dx * 34, 160 + gv.dy * 34); c.stroke();
  label(c, "floor o'clock", 902, 224, 14, P.amber);
  // lamp swings toward gravity
  const lx = 645 + gv.dx * 46, ly = 150 + Math.max(0, gv.dy) * 26 - (g === 2 ? 30 : 0);
  c.strokeStyle = "#0d0a18"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(645, 84); c.lineTo(lx, ly); c.stroke();
  c.fillStyle = "#ffd98a"; c.beginPath(); c.arc(lx, ly + 14, 26, 0, 7); c.fill();
  c.fillStyle = "rgba(255,217,138,0.16)"; c.beginPath(); c.arc(lx, ly + 14, 86, 0, 7); c.fill();
  // plant pot (fern points away from gravity; pot falls when UP)
  const py = g === 2 ? 120 : 486;
  box(c, 896, py, 72, 58, "#a8542e", "#6e3418");
  c.strokeStyle = "#4e9e57"; c.lineWidth = 6;
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(932, py + 4);
    c.quadraticCurveTo(932 + i * 22, py - 44, 932 + i * 34, py - 66 + Math.abs(i) * 12); c.stroke();
  }
  label(c, "PLANT POT", 932, py + 76, 14, P.amber);
  if (g === 2 && !state.inventory.includes("ironkey"))
    label(c, "🗝 something fell!", 932, py + 102, 17, P.teal);
  // crates, stove, vent, hooks, umbrella, teapot table, ladder, mirror, grate, board, toolbox
  box(c, 190, 470, 120, 112, "#7a5a33", "#4c3517");
  label(c, "THIS SIDE", 250, 512, 15); label(c, "DOWN ↓↑←→", 250, 536, 15, P.amber);
  box(c, 56, 486, 120, 96, "#333", "#111"); label(c, "IRON STOVE", 116, 534, 14);
  box(c, 252, 118, 64, 64, "#4a4266", "#241d3d"); label(c, "VENT", 284, 150, 14);
  box(c, 252, 250, 64, 120, "#4a3520", "#2c1e10"); label(c, "HOOKS", 284, 316, 14);
  box(c, 252, 452, 64, 108, "#3d5a66", "#22363d"); label(c, "☂ STAND", 284, 510, 14);
  box(c, 820, 330, 120, 16, "#7a4a21"); box(c, 872, 346, 14, 88, "#5c3a17");
  label(c, "🫖 TEA TABLE", 880, 318, 15, P.amber);
  c.strokeStyle = "#8a5a2b"; c.lineWidth = 8;
  c.beginPath(); c.moveTo(978, 200); c.lineTo(978, 530); c.moveTo(1022, 200); c.lineTo(1022, 530); c.stroke();
  c.lineWidth = 5;
  for (let y = 240; y < 530; y += 48) { c.beginPath(); c.moveTo(978, y); c.lineTo(1022, y); c.stroke(); }
  box(c, 964, 96, 72, 96, "#9fc6d8", "#5c3a17"); label(c, "MIRROR", 1000, 144, 13, "#17303d");
  box(c, 726, 552, 104, 36, "#2c2c34", "#111"); label(c, "GRATE ✦", 778, 570, 14, P.teal);
  box(c, 620, 556, 92, 32, "#8a5a2b", "#4c2c10"); label(c, "LOOSE BOARD", 666, 572, 12);
  box(c, 616, 462, 96, 62, "#94402c", "#5c2417"); label(c, "TOOLBOX", 664, 493, 14);
}
function drawFallenPile(c, state, kind) {
  // Loose things crash onto the gravity wall: the roll, made visible.
  const g = state.gravity;
  const colors = ["#b54434", "#2e6f6a", "#c98a2d", "#5b4b9e", "#7a9e43"];
  for (let i = 0; i < 14; i++) {
    const spread = (i * 67) % 420, lift = (i * 29) % 44;
    let x, y;
    if (g === 1) { x = 34 + lift; y = 150 + spread; }
    else if (g === 2) { x = 300 + spread; y = 104 + lift; }
    else { x = 1180 - lift; y = 150 + spread; }
    box(c, x, y, 30, 18, colors[i % 5], "rgba(0,0,0,.4)");
  }
  label(c, g === 1 ? "← everything fell this way" : "everything fell UP ↑", g === 1 ? 170 : 470, g === 2 ? 300 : 120, 16, P.amber);
}
export function drawDoorAndLocks(c, state) {
  const open = state.escaped;
  box(c, 1052, 168, 188, 428, open ? "#0e2a22" : "#4c2c10", "#2c1a08");
  if (!open) {
    box(c, 1066, 182, 160, 400, "#6e4520");
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 3;
    for (let x = 1098; x < 1226; x += 32) { c.beginPath(); c.moveTo(x, 182); c.lineTo(x, 582); c.stroke(); }
  } else {
    c.fillStyle = "#bfe8c8"; c.font = "bold 30px Georgia"; c.textAlign = "center";
    c.fillText("OUT! →", 1146, 208);
  }
  label(c, "THE DOOR · 3 LOCKS", 1146, 150, 17, P.amber);
  drawLockBadge(c, 1, state.locksOpen[0], 1146, 226);
  // Lock 1 keypad, mounted on the door, always visible
  box(c, 1072, 238, 104, 128, "#1d1830", P.teal);
  label(c, "LOCK 1", 1124, 254, 15, P.teal);
  box(c, 1084, 266, 80, 26, "#0d2a24");
  label(c, state.locksOpen[0] ? "4 1 7 ✓" : (state.keypadEntry.padEnd(3, "·").split("").join(" ")),
    1124, 280, 18, "#8ff5d2");
  c.font = "bold 15px Georgia"; c.fillStyle = P.cream; c.textAlign = "center";
  ["123", "456", "789"].forEach((row, r) =>
    row.split("").forEach((d, i) => c.fillText(d, 1096 + i * 28, 312 + r * 22)));
  drawLockBadge(c, 2, state.locksOpen[1], 1146, 376);
  // Lock 2 dial wheel with three symbol wheels
  c.fillStyle = "#1d1830"; c.beginPath(); c.arc(1124, 436, 52, 0, 7); c.fill();
  c.strokeStyle = state.crankFitted ? P.amber : "#6a5f8f"; c.lineWidth = 6; c.stroke();
  label(c, "LOCK 2 · DIAL", 1124, 404, 14, P.amber);
  label(c, state.dial.map((s) => ({ MOON: "☾", MOTH: "🦋", STAR: "★", KEY: "🗝" }[s])).join(" "),
    1124, 438, 21, P.cream);
  label(c, state.crankFitted ? "crank fitted ⚙" : "needs crank", 1124, 466, 13, P.teal);
  drawLockBadge(c, 3, state.locksOpen[2], 1146, 496);
  // Lock 3 keyhole
  box(c, 1088, 502, 72, 72, "#1d1830", P.plum);
  label(c, "LOCK 3", 1124, 518, 14, "#d9b8ff");
  c.fillStyle = state.oiled ? P.amber : "#8f8578";
  c.beginPath(); c.arc(1124, 542, 11, 0, 7); c.fill();
  c.fillRect(1119, 542, 10, 20);
  label(c, state.locksOpen[2] ? "OPEN ✓" : state.oiled ? "oiled" : "rusted", 1124, 590, 13, P.cream);
}
function drawLockBadge(c, n, isOpen, x, y) {
  c.fillStyle = isOpen ? P.green : P.red;
  c.beginPath(); c.arc(x - 66, y, 13, 0, 7); c.fill();
  label(c, isOpen ? "✓" : String(n), x - 66, y + 1, 15, "#fff");
}
export function drawMarmot(c, state, time) {
  // The marmot stands on the gravity floor, rotated with the room.
  const g = state.gravity;
  const spots = [
    { x: Math.min(980, Math.max(300, state.marmot.x)), y: 540 },
    { x: 116, y: Math.min(500, Math.max(220, state.marmot.x / 2)) },
    { x: Math.min(980, Math.max(300, state.marmot.x)), y: 176 },
    { x: 1188, y: 300 },
  ];
  const s = spots[g];
  c.save(); c.translate(s.x, s.y); c.rotate([0, Math.PI / 2, Math.PI, -Math.PI / 2][g]);
  const bob = Math.sin(time * 3) * 2;
  c.fillStyle = "#a9743f"; c.beginPath(); c.ellipse(0, bob, 30, 38, 0, 0, 7); c.fill();
  c.fillStyle = "#d9b380"; c.beginPath(); c.ellipse(0, 12 + bob, 19, 24, 0, 0, 7); c.fill();
  c.fillStyle = "#a9743f";
  c.beginPath(); c.arc(-24, -34 + bob, 10, 0, 7); c.arc(24, -34 + bob, 10, 0, 7); c.fill();
  c.beginPath(); c.arc(0, -26 + bob, 24, 0, 7); c.fill();
  c.fillStyle = "#f5e6c8"; c.beginPath(); c.ellipse(0, -16 + bob, 14, 10, 0, 0, 7); c.fill();
  c.fillStyle = "#171126";
  c.beginPath(); c.arc(-9, -30 + bob, 3.4, 0, 7); c.arc(9, -30 + bob, 3.4, 0, 7); c.fill();
  c.fillRect(-4, -14 + bob, 8, 9); // two front teeth
  c.restore();
  label(c, "you", s.x + (g === 1 ? 56 : 0), s.y + (g === 2 ? 62 : g === 1 ? 0 : 58), 14, P.amber);
}
export function drawFocusRing(c, state) {
  const s = HOTSPOTS.find((h) => h.id === state.focus);
  if (!s) return;
  c.strokeStyle = "rgba(255,184,77,0.9)"; c.lineWidth = 3;
  c.setLineDash([8, 6]); c.strokeRect(s.x - 5, s.y - 5, s.w + 10, s.h + 10); c.setLineDash([]);
}
