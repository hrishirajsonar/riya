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

// Notes from Hrishi, dropped into the infinite feed at fixed gift numbers.
// They read as one short story: a tease, a dare, a callback to the scan,
// a payoff at 100, then "That's it, Riya. Unless you're curious." at 101.
// Nothing on the page says more notes exist: 200, 500 and 1000 are only
// for someone curious enough to keep going.
// style: "note" (ink card), "golden" (gold card), "aside" (short and loud), "last" (the final note).
// finale: true adds the confetti burst. After the last entry, no more notes: only gifts.
export const MILESTONES = [
  { at: 10, style: 'note', emoji: 'face_with_raised_eyebrow',
    title: 'Still here?', body: 'Bold of you to pretend this is about the animals.' },

  { at: 25, style: 'golden', emoji: 'eyes', label: 'Golden card',
    title: 'Only people who secretly like me make it this\u00a0far.', small: 'Not saying anything. Just saying.' },

  { at: 40, style: 'note', emoji: 'boxing_glove',
    title: 'Beautiful. Loves to\u00a0fight.', body: 'And apparently can’t stop scrolling. The profile is complete.' },

  { at: 60, style: 'note', emoji: 'cow_face',
    title: 'The animals are gossiping.', body: 'They say you’re only still here because of me. I told them to stop.',
    small: '(I did not tell them to stop.)' },

  { at: 80, style: 'note', emoji: 'face_with_hand_over_mouth',
    title: 'Eighty gifts.', body: 'Honestly, I’m flattered. A little worried about your screen time. Mostly flattered.' },

  { at: 100, style: 'golden', finale: true, emoji: 'winking_face', label: 'Gift 100 · You made it',
    title: 'Okay, just admit\u00a0it.', body: 'You secretly liked me all\u00a0along.',
    small: 'Happy birthday, Riya. Have the best year yet.' },

  { at: 101, style: 'note', emoji: 'shushing_face',
    title: 'That’s it, Riya.', body: 'Unless you’re curious.' },

  { at: 150, style: 'aside', emoji: 'smiling_face_with_horns',
    title: '…Still here?', body: 'Naughty.' },

  { at: 200, style: 'aside', emoji: 'face_with_spiral_eyes',
    title: 'Are you crazy?', small: 'I said it was over a hundred gifts ago.' },

  { at: 500, style: 'aside', emoji: 'neutral_face',
    title: 'Seriously?', small: 'Five hundred. Okay, you really want to know. Fine. Keep going.' },

  // After Natsume Sōseki, who (legend says) translated "I love you" as this line.
  { at: 1000, style: 'last', emoji: 'full_moon', label: 'The last note',
    title: 'The moon is beautiful, isn’t\u00a0it?', body: 'Look it up and tell me what it looks\u00a0like.' },
];
