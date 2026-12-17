// ─────────────────────────────────────────────────────────────
//  Everything you might want to tweak lives in this one file.
// ─────────────────────────────────────────────────────────────

export const CONFIG = {
  // Her birthday (month is 1–12).
  birthday: { month: 12, day: 17 },

  // How many days after the birthday the site stays open.
  // (Once unlocked on a device, it stays unlocked there forever.)
  unlockDays: 30,

  // PREVIEW MODE — lets you test the birthday screens on any day.
  // Open the site with ?preview=1 in the URL, e.g.
  //   https://hrishirajsonar.github.io/riya/?preview=1
  // Add &jump=jackpot | gifts | feed to skip straight to a screen.
  // To disable preview entirely, set this to false.
  allowPreview: true,
};

// The "flirt track": special cards dropped into the infinite feed at
// fixed positions. Edit freely — `at` is the card number.
// style: "note" (plain) or "golden" (rare gold card). finale: true adds a confetti burst.
export const MILESTONES = [
  { at: 5,  style: 'note',   emoji: 'smiling_face_with_hearts',
    title: 'Still here?', body: 'RESPECT. 🫡' },

  { at: 10, style: 'golden', emoji: 'glowing_star',
    title: 'Golden card unlocked', body: 'I love that you’re here.',
    small: 'Rarest card in the deck. Felt right.' },

  { at: 20, style: 'note', emoji: 'sparkles',
    title: 'I knew you’d keep going.', body: 'You never back down from anything. Honestly? It’s a little attractive.' },

  { at: 30, style: 'note', emoji: 'sunflower',
    title: 'You seem to…', body: '…act like you don’t know you’re the most fun person in the office. You know.' },

  { at: 45, style: 'note', emoji: 'cow_face',
    title: 'Fun fact', body: 'The animals are happy because you don’t eat them. I’m happy for completely unrelated reasons.' },

  { at: 60, style: 'note', emoji: 'love_letter',
    title: 'Plot twist', body: 'These gifts were never really from the animals.',
    small: 'The cow was just the delivery guy.' },

  { at: 80, style: 'golden', emoji: 'sparkling_heart',
    title: 'Okay, honestly?', body: 'You’re the best. I’d love to hang out sometime. No animals required.',
    small: '(Fine. One animal.)' },

  { at: 100, style: 'golden', finale: true, emoji: 'crown',
    label: '★ Card 100 · You made it ★',
    title: 'I knew you were the\u00a0one.', body: 'Boyfriend? Break up with him and come with me.\u00a0😌' },

  { at: 101, style: 'note', emoji: 'rainbow',
    title: 'Anyway.', body: 'The gifts never stop. Neither do the animals. Scroll forever if you like.' },
];
