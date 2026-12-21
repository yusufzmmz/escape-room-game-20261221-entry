// Nine chained goals. Each lock rolls the room, and each roll is what makes
// the next goal reachable: the chain only works in this order, in this room.
export const GOALS = [
  { id: "painting", text: "Count what watches you in the painting" },
  { id: "chalk", text: "Take the chalk from the desk drawer" },
  { id: "lock1", text: "Open Lock 1 (keypad) — the room rolls 90°" },
  { id: "crank", text: "Catch the brass crank the bookshelf drops" },
  { id: "dial", text: "Fit the crank; set the dial MOON–MOTH–STAR" },
  { id: "lock2", text: "Open Lock 2 (dial) — the room rolls again" },
  { id: "ironkey", text: "Shake the plant pot; the iron key falls out" },
  { id: "oilkey", text: "Oil Lock 3, then turn the key while gravity is UP" },
  { id: "escape", text: "Open Lock 3 — the room rolls home. Walk out" },
];
export const HINTS = [
  "The painting is the keypad clue: count moths, moon, stars — in that order.",
  "The desk drawer is under the painting. Gravity DOWN, for now.",
  "Keypad on the door: moths, moon, stars. Three digits.",
  "Gravity points LEFT now. The bookshelf is a waterfall — search it.",
  "The rug fringe spells the dial order, but only read sideways: MOON, MOTH, STAR.",
  "Crank fitted and dial set? Turn the dial wheel itself.",
  "Gravity is UP: the plant pot hangs over you. Shake it and step back.",
  "Oil can in the crates, iron key in hand. Tumblers only fall open while gravity is UP.",
  "The door is open and the floor is the floor again. Walk out, marmot.",
];
