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
// style: "note" (plain), "golden" (rare gold card), "ticket" (the finale).
export const MILESTONES = [
  { at: 5,  style: 'note',   emoji: 'smiling_face_with_hearts',
    title: 'Still here?', body: 'RESPECT. 🫡' },

  { at: 10, style: 'golden', emoji: 'glowing_star',
    title: 'Golden card unlocked', body: 'I love that you’re here.',
    small: 'It’s the rarest card in the deck. Seemed fitting.' },

  { at: 20, style: 'note', emoji: 'sparkles',
    title: 'I knew you’d keep going.', body: 'You never let anything win. Not arguments, not deadlines, and apparently not this feed either.' },

  { at: 30, style: 'note', emoji: 'sunflower',
    title: 'You seem to think', body: 'nobody notices how much brighter a room gets when you walk in. Somebody does.' },

  { at: 45, style: 'note', emoji: 'cow_face',
    title: 'Fun fact', body: 'The animals are happy because you don’t eat them. I’m happy for a completely different reason.' },

  { at: 60, style: 'note', emoji: 'love_letter',
    title: 'Confession', body: 'I made a hundred cards because one card felt like too little, and saying it out loud felt like too much.' },

  { at: 80, style: 'golden', emoji: 'sparkling_heart',
    title: 'Okay, real talk.', body: 'Talking to you is the best part of my workday.',
    small: 'Most days, the best part of my day.' },

  { at: 100, style: 'ticket' },

  { at: 101, style: 'note', emoji: 'rainbow',
    title: 'Anyway.', body: 'The gifts never stop. Neither do the animals. Scroll forever if you like.' },
];

// The finale ticket (card 100).
export const TICKET = {
  headline: 'JACKPOT TICKET',
  prize: 'One dinner with Hrishi',
  fineprint: [
    'Coffee also accepted if you’re scared.',
    'Valid whenever you say yes.',
    'Non-transferable. Non-refundable. Non-negotiable.',
  ],
  claimed: 'Screenshot this and send it to me. That’s how claiming works. 🎟️',
};
