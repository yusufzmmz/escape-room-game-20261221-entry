// Game state and the chained-lock logic. The transformative rule of this
// revision: opening a lock does not roll the room for you — you choose
// which way it falls, each fall frees different tools and breaks a named
// thing, wrong codes and greedy falls toll the landlord's bell (seven
// tolls and he re-locks a lock), the bell rope rolls the room yourself
// for one toll, and the four moths land on the next clue.
import { GRAVITIES, KEYPAD_CODE, DIAL_CODE, DIAL_SYMBOLS, BELL_LIMIT } from "./config.js";
import { TOOLS, toolById } from "./tools.js";
import { GOALS, HINTS } from "./goals.js";
import { hotspotById } from "./hotspots.js";
import { fallOptions, applyFall, pullBellRope, tollBell } from "./fall.js";

export { fallOptions, pullBellRope };
export function createState(mode = "story") {
  return {
    mode, gravity: 0, locksOpen: [false, false, false],
    inventory: [], selected: null, goalsDone: new Set(), broken: new Set(),
    message: "Three locks. One room. Every lock makes YOU choose which way it falls — mind the landlord's bell (7 tolls wakes him).",
    banner: "", bannerT: 0, panel: null, pendingFall: null,
    keypadEntry: "", dial: ["KEY", "KEY", "KEY"],
    crankFitted: false, oiled: false, escaped: false,
    bells: 0, bellFlash: 0, gloveUsed: false, landlordCame: false,
    clicks: 0, clicksSinceGoal: 0, seconds: 0, hintShown: "",
    marmot: { x: 640, y: 560 }, focus: "painting", rollAnim: 0, rollFrom: 0,
  };
}
export function goalIndex(state) {
  const i = GOALS.findIndex((g) => !state.goalsDone.has(g.id));
  return i === -1 ? GOALS.length : i;
}
function done(state, id, banner) {
  if (!state.goalsDone.has(id)) { state.goalsDone.add(id); state.clicksSinceGoal = 0; }
  if (banner) { state.banner = banner; state.bannerT = 4; }
}
function give(state, toolId) {
  if (state.inventory.includes(toolId)) return false;
  state.inventory.push(toolId);
  const t = toolById(toolId);
  state.message = `Picked up: ${t.name}. ${t.use}`;
  state.banner = `+ ${t.name.toUpperCase()}`; state.bannerT = 2.5;
  return true;
}
// A lock opens: the room hangs, waiting for your choice of fall.
export function openLock(state, n) {
  state.locksOpen[n - 1] = true;
  if (n === 3) {
    done(state, "oilkey"); done(state, "escape");
    if (state.bells < BELL_LIMIT) done(state, "bells");
    state.gravity = 0; state.escaped = true; state.pendingFall = null; state.panel = null;
    state.banner = `LOCK 3 OPEN — THE ROOM ROLLS HOME. OUT IN ${state.bells} BELLS!`;
    state.bannerT = 99;
    state.message = `Gravity is DOWN, the floor is the floor, and the door stands open. You escaped with ${state.bells}/${BELL_LIMIT} bells and ${state.inventory.length}/20 tools. The moths follow you out.`;
    return;
  }
  done(state, n === 1 ? "lock1" : "lock2");
  state.pendingFall = n;
  state.panel = "fall";
  state.banner = `LOCK ${n} OPEN — WHICH WAY DOES THE ROOM FALL?`;
  state.bannerT = 99;
  state.message = `Lock ${n} clicks open and the whole room leans, waiting. Choose the fall: safe walls ring nothing, greedy walls free more and toll the bell.`;
}
export function chooseFall(state, gravity) {
  if (!state.pendingFall) return false;
  const lockNo = state.pendingFall;
  applyFall(state, gravity, lockNo);
  if (lockNo === 1) done(state, "fall1");
  return true;
}
export function pressKeypad(state, digit) {
  if (state.locksOpen[0]) { state.message = "Lock 1 is open. The keypad dreams of moths."; return; }
  if (digit === "C") { state.keypadEntry = ""; return; }
  state.keypadEntry = (state.keypadEntry + digit).slice(-3);
  if (state.keypadEntry.length === 3) {
    if (state.keypadEntry === KEYPAD_CODE) { state.keypadEntry = ""; openLock(state, 1); }
    else {
      const wrong = state.keypadEntry; state.keypadEntry = "";
      if (!tollBell(state, "wrong keypad code"))
        state.message = `Keypad buzzes: ${wrong} is wrong — and somewhere upstairs a bell tolls (${state.bells}/${BELL_LIMIT}). Count again: moths, moon, stars.`;
    }
  }
}
export function cycleDial(state, wheel) {
  if (!state.crankFitted) { state.message = "The dial wheels will not turn without the brass crank fitted."; return; }
  const i = DIAL_SYMBOLS.indexOf(state.dial[wheel]);
  state.dial[wheel] = DIAL_SYMBOLS[(i + 1) % DIAL_SYMBOLS.length];
  state.message = `Dial reads ${state.dial.join(" – ")}. The rug fringe knew the order.`;
  if (state.dial.join() === DIAL_CODE.join()) done(state, "dial", "DIAL SET: MOON–MOTH–STAR");
}
export function turnDial(state) {
  if (state.locksOpen[1]) { state.message = "Lock 2 is open; the wheel spins free."; return; }
  if (!state.crankFitted) { state.message = "A square socket, no crank. Any sideways fall shakes one out of the bookshelf."; return; }
  if (state.dial.join() !== DIAL_CODE.join()) {
    if (!tollBell(state, "wrong dial turn"))
      state.message = `The wheel grinds, refuses — and a bell tolls upstairs (${state.bells}/${BELL_LIMIT}). ${state.dial.join("–")} is not the rug's order.`;
    return;
  }
  done(state, "dial"); openLock(state, 2);
}
export function useToolOn(state, toolId, targetId) {
  if (toolId === "crank" && targetId === "dial") {
    if (state.crankFitted) { state.message = "The crank is already fitted."; return true; }
    state.crankFitted = true; state.panel = "dial";
    state.message = "Crank fitted with a clunk. Now set the three wheels: the rug fringe, read sideways.";
    return true;
  }
  if (toolId === "oil" && targetId === "keyhole") {
    state.oiled = true; state.message = "Oil sighs into Lock 3. Now the iron key — tumblers fall with gravity, so it turns only while gravity is vertical (UP or DOWN).";
    return true;
  }
  if (toolId === "ironkey" && targetId === "keyhole") {
    if (state.locksOpen[2]) { state.message = "Already out, marmot."; return true; }
    if (!state.oiled) { state.message = "The key turns a degree and sticks: rust. Oil first."; return true; }
    if (state.gravity === 1 || state.gravity === 3) {
      state.message = "Sideways, the tumblers hang across the keyway. Roll the room vertical — pull the bell rope (G), one toll — then turn.";
      return true;
    }
    openLock(state, 3); return true;
  }
  if (toolId === "magnet" && targetId === "floorGrate") { give(state, "marble"); return true; }
  if (toolId === "chalk") { state.message = `You chalk a bold arrow on ${GRAVITIES[state.gravity].floor}: THIS IS DOWN, FOR NOW.`; return true; }
  if (toolId === "marble") { state.message = `The marble rolls ${GRAVITIES[state.gravity].name}. Gravity confirmed, the cheap way.`; return true; }
  if (toolId === "whistle") { state.message = "One soft note. Pip, Vesper, Lumen and Sable circle you once, then land back on the next clue."; return true; }
  if (toolId === "screwdriver" && targetId === "wallVent") {
    state.message = "Vent open: dust, a feather, and a view of the next room falling the other way."; return true;
  }
  return false;
}
export function interact(state, id) {
  const spot = hotspotById(id);
  if (!spot || state.landlordCame) return;
  state.clicks++; state.clicksSinceGoal++;
  state.focus = id;
  state.marmot.x = spot.x + spot.w / 2;
  if (state.pendingFall) { state.message = "The room is leaning, waiting. Choose which way it falls first."; return; }
  if (state.selected && useToolOn(state, state.selected, id)) { state.selected = null; return; }
  if (id === "bellRope" && state.inventory.includes("glove")) { pullBellRope(state); return; }
  if (id === "painting") done(state, "painting");
  if (id === "rug" && (state.gravity === 1 || state.gravity === 3)) {
    done(state, "moths");
    state.message = "The moths land on the fringe. Sideways, it reads clearly: MOON – MOTH – STAR. That is the dial order.";
  } else if (id === "keypad" && !state.locksOpen[0]) { state.panel = "keypad"; state.message = "Lock 1 keypad. Three digits: moths, moon, stars. A wrong code tolls a bell."; return; }
  else if (id === "dial") { state.panel = "dial"; state.message = state.crankFitted ? "Set MOON–MOTH–STAR, then TURN. A wrong turn tolls a bell." : "Lock 2 dial. Square socket, no crank — yet."; return; }
  else if (id === "doorHandle") {
    const left = state.locksOpen.filter((o) => !o).length;
    state.message = state.escaped ? "Open air. You walk out." : `The handle rattles. ${left} lock${left === 1 ? "" : "s"} still hold${left === 1 ? "s" : ""} — and each one makes you choose a fall.`;
    return;
  } else state.message = spot.say;
  // Tools drop only in their gravity: your chosen fall frees them.
  for (const tool of TOOLS) {
    if (tool.from !== id || state.inventory.includes(tool.id)) continue;
    if (tool.needs && !state.inventory.includes(tool.needs)) {
      state.message = `${spot.say} You need the ${toolById(tool.needs).name} for this.`; continue;
    }
    if (!tool.gravity.includes(state.gravity)) {
      const ways = tool.gravity.map((g) => GRAVITIES[g].name).join(" or ");
      state.message = `${spot.say} (The ${tool.name} is here, but only drops when gravity points ${ways}.)`;
      continue;
    }
    give(state, tool.id);
    if (tool.id === "chalk") done(state, "chalk");
    if (tool.id === "crank") done(state, "crank");
    if (tool.id === "ironkey") done(state, "ironkey");
  }
}
export function requestHint(state) {
  if (state.mode === "nohint") { state.message = "NO-HINT mode: the moths believe in you."; return; }
  const stalled = state.clicksSinceGoal >= 12 || state.seconds >= 90;
  if (!stalled && state.mode === "story") {
    state.message = `No hint yet — the room has not stalled (${state.clicksSinceGoal}/12 clicks since progress). Follow the moths.`;
    return;
  }
  const i = Math.min(goalIndex(state), HINTS.length - 1);
  state.hintShown = HINTS[i];
  state.message = `Hint: ${HINTS[i]}`;
}
export function tick(state, dt) {
  state.seconds += dt;
  if (state.bannerT > 0 && state.bannerT < 90) state.bannerT -= dt;
  if (state.bellFlash > 0) state.bellFlash = Math.max(0, state.bellFlash - dt * 1.4);
  if (state.rollAnim > 0) state.rollAnim = Math.max(0, state.rollAnim - dt * 0.7);
  if (state.mode === "timed" && state.seconds >= 600 && !state.escaped) {
    state.message = "Time. The room falls on without you — press R to restart the ten minutes.";
  }
}
