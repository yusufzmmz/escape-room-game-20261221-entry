// Marmot Turnside III — entry point. One room, three locks, and you choose
// which way it falls: 3 locks × 4 gravities × 30 hotspots × 20 tools ×
// 12 goals × 4 modes, seven landlord's bells, four named moths who land
// on the next clue. Safe falls ring nothing; greedy falls free more.
import { createState, tick, goalIndex } from "./state.js";
import { drawRoomShell, drawPaintingClue, drawFurniture, drawDoorAndLocks, drawLandlordShadow, drawMarmot, drawMoths, drawFocusRing } from "./render-room.js";
import { drawTopBar, drawBottomBar, drawBanner, drawPanels } from "./render-hud.js";
import { handleClick, handleKey } from "./input.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const state = createState(params.get("mode") || "story");
const shot = params.get("shot");
if (shot) applyShot(state, shot);

function drawDustFall(c, time) {
  // Dust drifts toward gravity: the room's compass, always on screen.
  const dirs = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  const [dx, dy] = dirs[state.gravity];
  c.fillStyle = "rgba(245,230,200,0.5)";
  for (let i = 0; i < 46; i++) {
    const seed = i * 173.3;
    const px = 60 + ((seed + dx * time * 26) % 1160 + 1160) % 1160;
    const py = 96 + ((seed * 1.7 + dy * time * 26) % 480 + 480) % 480;
    c.fillRect(px, py, 3, 3);
  }
}
function frame(now) {
  const time = shot ? 2.4 : now / 1000;
  if (!shot) tick(state, 1 / 60);
  drawRoomShell(ctx, state);
  drawFurniture(ctx, state);
  drawPaintingClue(ctx, state);
  drawDoorAndLocks(ctx, state);
  drawLandlordShadow(ctx, state, time);
  drawDustFall(ctx, time);
  drawMarmot(ctx, state, time);
  drawMoths(ctx, state, time, goalIndex(state));
  drawFocusRing(ctx, state);
  drawTopBar(ctx, state);
  drawBottomBar(ctx, state);
  drawPanels(ctx, state);
  drawBanner(ctx, state);
  if (!shot) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

canvas.addEventListener("click", (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (canvas.width / r.width);
  const y = (e.clientY - r.top) * (canvas.height / r.height);
  handleClick(state, x, y);
  if (shot) frame(0);
});
window.addEventListener("keydown", (e) => {
  if (e.key.startsWith("Arrow") || e.key === " ") e.preventDefault();
  handleKey(state, e.key);
  if (shot) frame(0);
});
