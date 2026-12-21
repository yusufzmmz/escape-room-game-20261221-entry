// Marmot Turnside II: one room, three locks, and YOU choose which way the
// room falls every time a lock opens. Each fall breaks one named thing,
// frees another, and may toll the landlord's bell. Seven tolls and the
// landlord comes downstairs. The four moths from the painting follow the
// lamp and land on the next clue, so the room itself points at its secret.
export const W = 1280, H = 720;
export const ROOM = { x: 24, y: 76, w: 1232, h: 520 };
export const GRAVITIES = [
  { name: "DOWN", floor: "the floor", arrow: "▼", dx: 0, dy: 1 },
  { name: "LEFT", floor: "the left wall", arrow: "◀", dx: -1, dy: 0 },
  { name: "UP", floor: "the ceiling", arrow: "▲", dx: 0, dy: -1 },
  { name: "RIGHT", floor: "the right wall", arrow: "▶", dx: 1, dy: 0 },
];
export const MODES = [
  { id: "story", name: "STORY", note: "hint after a stall" },
  { id: "timed", name: "TIMED 10:00", note: "beat the clock" },
  { id: "nohint", name: "NO-HINT", note: "trust the moths" },
  { id: "bellringer", name: "BELLRINGER", note: "7 bells ends it" },
];
export const KEYPAD_CODE = "417"; // 4 moths, 1 moon, 7 stars in the painting
export const DIAL_CODE = ["MOON", "MOTH", "STAR"]; // rug-fringe order, read sideways
export const DIAL_SYMBOLS = ["MOON", "MOTH", "STAR", "KEY"];
export const BELL_LIMIT = 7; // the landlord wakes on the seventh toll
export const MOTHS = ["Pip", "Vesper", "Lumen", "Sable"];
export const PALETTE = {
  ink: "#14101f", wall: "#2e2450", wallDark: "#211838", floor: "#4a2f22",
  amber: "#ffb84d", cream: "#f5e6c8", teal: "#2ec4b6", plum: "#7b4b94",
  red: "#e4572e", green: "#7bc950", paper: "#efe3c2",
};
export const TITLE = "MARMOT TURNSIDE II";
export const TAGLINE = "you choose which way the room falls · 30 hotspots × 20 tools";
export const SCALE_LINE = "3 locks × 4 gravities × 30 hotspots × 20 tools × 12 goals × 4 modes";
