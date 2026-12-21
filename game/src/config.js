// Marmot Turnside: one room, three locks, and a room that rolls 90 degrees
// every time a lock opens. The ceiling becomes the floor, furniture falls,
// and the clue you read standing up is wrong lying down.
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
  { id: "timed", name: "TIMED 10:00", note: "the room keeps rolling" },
  { id: "nohint", name: "NO-HINT", note: "trust the painting" },
];
export const KEYPAD_CODE = "417"; // 4 moths, 1 moon, 7 stars in the painting
export const DIAL_CODE = ["MOON", "MOTH", "STAR"]; // rug-fringe order, read sideways
export const DIAL_SYMBOLS = ["MOON", "MOTH", "STAR", "KEY"];
export const PALETTE = {
  ink: "#171126", wall: "#2b2144", wallDark: "#211838", floor: "#4a2f22",
  amber: "#ffb84d", cream: "#f5e6c8", teal: "#2ec4b6", plum: "#7b4b94",
  red: "#e4572e", green: "#7bc950", paper: "#efe3c2",
};
export const TITLE = "MARMOT TURNSIDE";
export const TAGLINE = "every lock you open rolls the room 90°";
