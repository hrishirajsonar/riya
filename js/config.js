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

// Notes from Hrishi, placed in the feed right after the gift numbered `at`
// (notes don't take a gift number: Gift 10, the note, then Gift 11).
// They read as one short story: a tease, a dare, a callback to the scan,
// a payoff at 100 and, right after it, "That's it, Riya. Unless you're
// curious." Nothing on the page says more notes exist: 150, 200, 500 and the
// moon after gift 1000 are only for someone curious enough to keep going.
// The feed ends with the last note.
//
// style: "note" (wine and gold), "golden" (gold foil), "aside" (short and loud), "last" (the moon).
// finale: true adds the confetti. home: the "go home" link at the bottom of the
// note, which warms up the deeper she goes.
export const MILESTONES = [
  { at: 10, style: 'note', emoji: 'face_with_raised_eyebrow', home: 'Go home',
    title: 'Still here?', body: 'Bold of you to pretend this is about the animals.' },

  { at: 25, style: 'golden', emoji: 'eyes', label: 'Golden card', home: 'Go home',
    title: 'Only people who secretly like me make it this\u00a0far.', small: 'Not saying anything. Just saying.' },

  { at: 40, style: 'note', emoji: 'boxing_glove', home: 'Go home',
    title: 'Beautiful. Loves to\u00a0fight.', body: 'And apparently can’t stop scrolling. The profile is complete.' },

  { at: 60, style: 'note', emoji: 'cow_face', home: 'Go home',
    title: 'The animals are gossiping.', body: 'They say you’re only still here because of me. I told them to stop.',
    small: '(I did not tell them to stop.)' },

  { at: 80, style: 'note', emoji: 'face_with_hand_over_mouth', home: 'Go home',
    title: 'Eighty gifts.', body: 'Honestly, I’m flattered. A little worried about your screen time. Mostly flattered.' },

  { at: 100, style: 'golden', finale: true, emoji: 'winking_face', label: 'Gift 100 · You made it', home: 'Go home, Riya',
    title: 'Okay, just admit\u00a0it.', body: 'You secretly liked me all\u00a0along.',
    small: 'Happy birthday, Riya. Have the best year yet.' },

  { at: 100, style: 'note', emoji: 'shushing_face', home: 'Go home, Riya. Or don’t.',
    title: 'That’s it, Riya.', body: 'Unless you’re curious.' },

  { at: 150, style: 'aside', emoji: 'smiling_face_with_horns', home: 'Riya, go home.',
    title: '…Still here?', body: 'Naughty.' },

  { at: 200, style: 'aside', emoji: 'face_with_spiral_eyes', home: 'Come on, Riya. Go home.',
    title: 'Are you crazy?', small: 'I said it was over a hundred gifts ago.' },

  { at: 500, style: 'aside', emoji: 'neutral_face', home: 'Or go home, Riya. I’ll still be here.',
    title: 'Seriously?', small: 'Five hundred. Okay, you really want to know. Fine. Keep going.' },

  // After Natsume Sōseki, who (legend says) translated "I love you" as this line.
  { at: 1000, style: 'last', emoji: 'full_moon', label: 'The last note', home: 'Goodnight, Riya',
    title: 'The moon is beautiful, isn’t\u00a0it?', body: 'Look it up and tell me what it looks\u00a0like.' },
];
