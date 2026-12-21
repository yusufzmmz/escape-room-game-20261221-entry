// The twenty named tools. Each one is freed by a specific fall: what is
// out of reach standing up drops into your hands when you choose to drop
// the room that way. Greedy falls free more — and toll the bell.
export const TOOLS = [
  { id: "chalk", name: "Chalk Stub", icon: "✎", from: "deskDrawer", gravity: [0],
    use: "Mark the wall that is the floor. Future you says thanks." },
  { id: "glove", name: "Velvet Glove", icon: "🧤", from: "bellRope", gravity: [0],
    use: "Muffles the bell rope: your first manual roll is silent." },
  { id: "crank", name: "Brass Crank", icon: "⚙", from: "bookshelf", gravity: [1, 3],
    use: "Fits the dial wheel of Lock 2. Any sideways fall shakes it loose." },
  { id: "magnet", name: "Magnet on String", icon: "🧲", from: "coatHooks", gravity: [1],
    use: "Fishes metal out of the floor grate. Only the LEFT fall frees it." },
  { id: "ribbon", name: "Red Ribbon", icon: "🎀", from: "mirror", gravity: [3],
    use: "Streams toward the floor, whichever wall that is. A greedy-fall prize." },
  { id: "watch", name: "Pocket Watch", icon: "⏱", from: "clock", gravity: [3],
    use: "It ticks backwards in this room. Cosmetic, probably." },
  { id: "marble", name: "Glass Marble", icon: "🔮", from: "floorGrate", gravity: [1, 3], needs: "magnet",
    use: "Rolls toward gravity. A pocket-sized plumb line." },
  { id: "cup", name: "Tin Cup", icon: "🥫", from: "teapot", gravity: [1],
    use: "A marble in a tin cup makes a fine gravity alarm." },
  { id: "whistle", name: "Tin Whistle", icon: "🎵", from: "gramophone", gravity: [1, 3],
    use: "One soft note and the four moths come to you." },
  { id: "ironkey", name: "Iron Key", icon: "🗝", from: "plantPot", gravity: [2, 0],
    use: "Buried in the plant pot. UP drops it out; DOWN smashes it free." },
  { id: "oil", name: "Oil Can", icon: "🛢", from: "crateStack", gravity: [2, 0],
    use: "Lock 3 is rusted stiff. Oil first, key second." },
  { id: "duster", name: "Feather Duster", icon: "🪶", from: "umbrellaStand", gravity: [2],
    use: "Dusts the painting. The moths were never dust." },
  { id: "crystal", name: "Lamp Crystal", icon: "💎", from: "lamp", gravity: [2],
    use: "Fell from the lamp when the ceiling became the floor. It glows." },
  { id: "screwdriver", name: "Screwdriver", icon: "🪛", from: "toolbox", gravity: [0],
    use: "Opens the wall vent." },
  { id: "wedge", name: "Wooden Wedge", icon: "▲", from: "looseBoard", gravity: [0],
    use: "Props the desk drawer open when gravity wants it shut." },
  { id: "coin", name: "Skirting Coin", icon: "🪙", from: "skirtingDrawer", gravity: [1],
    use: "Heads: a moth. Tails: the same moth, judging you." },
  { id: "note", name: "Safe Note", icon: "✉", from: "wallSafe", gravity: [3],
    use: "\"Dear tenant: the room is yours. The bells are mine. — L.\"" },
  { id: "latch", name: "Window Latch", icon: "🪟", from: "windowSeat", gravity: [0],
    use: "The window stays painted shut. The latch is a souvenir." },
  { id: "poker", name: "Fire Poker", icon: "♨", from: "stove", gravity: [3],
    use: "For stirring cold ash and warmer arguments." },
  { id: "pin", name: "Counterweight Pin", icon: "📌", from: "counterweight", gravity: [2, 3],
    use: "Pins the counterweight. The room notices, and approves." },
];
export function toolById(id) { return TOOLS.find((t) => t.id === id); }
export function toolsFreedBy(gravity, owned) {
  return TOOLS.filter((t) => t.gravity.includes(gravity) && !owned.includes(t.id));
}
