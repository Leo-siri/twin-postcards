// Twin Postcards — level definitions.
// Scene space is 596 x 512 (one picture). Each difference is a hotspot that
// can be clicked on EITHER picture; render.js draws the right-hand picture
// with every listed change applied, the left-hand picture without them.
export const SCENE_W = 596;
export const SCENE_H = 512;

export const LEVELS = [
  {
    id: "harbor",
    title: "Harbor at Dawn",
    subtitle: "Postcard No. 1 · the fishing pier",
    timeLimit: 180,
    diffs: [
      { id: "sun", x: 96, y: 88, r: 44, label: "the sun changed colour" },
      { id: "birds", x: 300, y: 74, r: 40, label: "one gull flew away" },
      { id: "lighthouse", x: 508, y: 196, r: 42, label: "the lighthouse stripe changed colour" },
      { id: "flag", x: 196, y: 238, r: 38, label: "the sailboat lost its pennant" },
      { id: "window", x: 408, y: 262, r: 36, label: "a cottage window went dark" },
      { id: "sign", x: 92, y: 392, r: 42, label: "the pier number changed" },
      { id: "buoy", x: 330, y: 402, r: 38, label: "the buoy changed colour" },
      { id: "catfish", x: 478, y: 438, r: 44, label: "the cat's fish vanished" },
    ],
  },
  {
    id: "cafe",
    title: "Café Terrace",
    subtitle: "Postcard No. 2 · morning espresso",
    timeLimit: 210,
    diffs: [
      { id: "awning", x: 190, y: 118, r: 46, label: "the awning stripes changed colour" },
      { id: "clock", x: 492, y: 104, r: 38, label: "the café clock shows a new time" },
      { id: "lights", x: 348, y: 176, r: 40, label: "a string-light bulb went out" },
      { id: "menu", x: 84, y: 286, r: 42, label: "the menu board special changed" },
      { id: "steam", x: 252, y: 348, r: 36, label: "the espresso stopped steaming" },
      { id: "croissant", x: 392, y: 356, r: 38, label: "a croissant was eaten" },
      { id: "flower", x: 516, y: 330, r: 38, label: "the planter flowers changed colour" },
      { id: "umbrella", x: 140, y: 428, r: 42, label: "the umbrella changed colour" },
      { id: "cat", x: 472, y: 446, r: 42, label: "the café cat lost its bow" },
    ],
  },
  {
    id: "garden",
    title: "Moon Garden",
    subtitle: "Postcard No. 3 · after midnight",
    timeLimit: 240,
    diffs: [
      { id: "moon", x: 496, y: 84, r: 44, label: "the moon changed phase" },
      { id: "stars", x: 150, y: 78, r: 42, label: "a bright star disappeared" },
      { id: "owl", x: 104, y: 196, r: 40, label: "the owl closed its eyes" },
      { id: "apples", x: 262, y: 168, r: 42, label: "an apple fell from the tree" },
      { id: "lantern", x: 412, y: 252, r: 38, label: "the lantern changed colour" },
      { id: "mushroom", x: 168, y: 372, r: 40, label: "the toadstool lost its spots" },
      { id: "gate", x: 330, y: 356, r: 42, label: "the garden gate swung open" },
      { id: "lily", x: 478, y: 420, r: 40, label: "the pond lily bloomed" },
      { id: "fox", x: 250, y: 452, r: 44, label: "the fox's tail tip changed colour" },
      { id: "fireflies", x: 512, y: 316, r: 38, label: "the fireflies gathered elsewhere" },
    ],
  },
];
