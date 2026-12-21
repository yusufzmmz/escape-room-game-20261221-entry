// The fall choice, the landlord's bells, and the moths. This is the verb
// the whole revision turns on: a lock does not roll the room for you any
// more — YOU pick which way it falls, the panel prices both falls before
// you commit (what each frees, what each breaks, what each costs in
// bells), and the bell rope lets you roll the room yourself at any time
// for one toll. Pip, Vesper, Lumen and Sable leave the painting, orbit
// the lamp, and land on the next clue after every fall.
import { GRAVITIES, BELL_LIMIT, MOTHS } from "./config.js";
import { toolsFreedBy } from "./tools.js";
import { GOALS } from "./goals.js";
import { hotspotById } from "./hotspots.js";

// What breaks when the room lands on each wall. Safe walls break nothing
// that rings; greedy walls free richer tools and toll one bell.
export const FALL_DAMAGE = [
  { breaks: "the plant pot smashes", item: "plantPot", bells: 1, mood: "GREEDY" },
  { breaks: "nothing that rings", item: null, bells: 0, mood: "SAFE" },
  { breaks: "nothing that rings", item: null, bells: 0, mood: "SAFE" },
  { breaks: "the tall mirror cracks", item: "mirror", bells: 1, mood: "GREEDY" },
];

// The two falls a freshly opened lock offers: 90 degrees either way.
export function fallOptions(state) {
  return [(state.gravity + 1) % 4, (state.gravity + 3) % 4].map((gravity) => {
    const dmg = FALL_DAMAGE[gravity];
    const freed = toolsFreedBy(gravity, state.inventory).map((t) => t.name);
    return {
      gravity, mood: dmg.mood, bells: dmg.bells, breaks: dmg.breaks,
      frees: freed.slice(0, 3), freesMore: Math.max(0, freed.length - 3),
      label: `FALL ${GRAVITIES[gravity].arrow} ${GRAVITIES[gravity].name}`,
    };
  });
}

export function tollBell(state, why) {
  state.bells += 1;
  state.bellFlash = 1;
  if (state.bells >= BELL_LIMIT && !state.escaped) {
    if (state.mode === "bellringer") {
      state.landlordCame = true;
      state.banner = "SEVEN BELLS — THE LANDLORD IS HERE. PRESS R.";
      state.bannerT = 99;
      state.message = "Seven tolls. Boots on the stair, a key in the door. BELLRINGER run over — press R to try a quieter escape.";
    } else {
      // The landlord re-locks the most recent lock and goes back to bed.
      const last = state.locksOpen.lastIndexOf(true);
      if (last >= 0 && last < 2) state.locksOpen[last] = false;
      state.bells = 4;
      state.banner = "SEVEN BELLS — THE LANDLORD COMES DOWNSTAIRS!";
      state.bannerT = 5;
      state.message = last >= 0
        ? `Seven tolls (${why}). The landlord comes down, re-locks Lock ${last + 1}, and leaves you on four bells. Quietly, now.`
        : `Seven tolls (${why}). The landlord bangs on the ceiling and leaves you on four bells. Quietly, now.`;
    }
    return true;
  }
  return false;
}

// Commit a chosen fall: gravity moves, the fragile thing breaks, bells
// toll, and the moths relocate to the next clue.
export function applyFall(state, gravity, lockNo, controlled = false) {
  const dmg = FALL_DAMAGE[gravity];
  state.rollFrom = state.gravity;
  state.gravity = gravity;
  state.rollAnim = 1;
  state.pendingFall = null;
  state.panel = null;
  if (dmg.item && !controlled) state.broken.add(dmg.item);
  const g = GRAVITIES[gravity];
  state.banner = lockNo
    ? `LOCK ${lockNo} OPEN — YOU DROP THE ROOM ${g.arrow} ${g.name}!`
    : `YOU PULL THE ROPE — THE ROOM FALLS ${g.arrow} ${g.name}!`;
  state.bannerT = 4.5;
  state.message = controlled
    ? `You ease the room onto ${g.floor} with the rope. Nothing breaks — only the bell complains. The moths land on the next clue.`
    : `The room falls onto ${g.floor}. ${dmg.breaks === "nothing that rings" ? "Nothing rings." : `Crash: ${dmg.breaks}.`} The moths scatter, then land on the next clue.`;
  if (dmg.bells > 0 && !controlled) tollBell(state, dmg.breaks);
  return dmg;
}

// Pull the bell rope: roll the room 90 degrees yourself, any time.
// The velvet glove muffles the first pull; every later pull tolls.
export function pullBellRope(state) {
  if (state.escaped || state.landlordCame || state.pendingFall) return false;
  const silent = state.inventory.includes("glove") && !state.gloveUsed;
  if (silent) state.gloveUsed = true;
  applyFall(state, (state.gravity + 1) % 4, 0, true); // rope rolls are controlled: no breakage
  if (silent) {
    state.message += " The velvet glove muffles the rope: no bell. That trick works once.";
  } else {
    const woke = tollBell(state, "bell rope");
    if (!woke) state.message += ` The landlord's bell tolls: ${state.bells}/${BELL_LIMIT}.`;
  }
  return true;
}

// Where the moths point: the hotspot of the first unfinished goal.
export function mothTarget(state, goalIndex) {
  if (!state.goalsDone.has("painting")) return null; // still in the painting
  const goal = GOALS[Math.min(goalIndex, GOALS.length - 1)];
  const spot = hotspotById(goal ? goal.moth : "doorHandle");
  return spot ? { spot, goal } : null;
}
export function mothNames() { return MOTHS.join(", "); }
