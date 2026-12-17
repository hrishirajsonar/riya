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
  { at: 10, style: 'note', emoji: 'face_with_raised_eyebrow',
    title: 'Still here?', body: 'Bold of you to pretend this is about the animals.' },

  { at: 25, style: 'golden', emoji: 'eyes',
    title: 'Golden card unlocked', body: 'Only people who secretly like me make it this far.',
    small: 'Not saying anything. Just saying.' },

  { at: 40, style: 'note', emoji: 'boxing_glove',
    title: 'Beautiful. Loves to fight.', body: '…and apparently can’t stop scrolling. The profile is complete.' },

  { at: 60, style: 'note', emoji: 'cow_face',
    title: 'The animals are gossiping', body: 'They say you’re only still here because of me. I told them to stop.',
    small: '(I did not tell them to stop.)' },

  { at: 80, style: 'note', emoji: 'face_with_hand_over_mouth',
    title: '80 cards.', body: 'Honestly, I’m flattered. Slightly worried about your screen time, but flattered.' },

  { at: 100, style: 'golden', finale: true, emoji: 'winking_face',
    label: 'Card 100 · You made it',
    title: 'Okay, just admit\u00a0it.', body: 'You secretly liked me all\u00a0along.',
    small: 'Happy birthday, Riya. Have the best year yet.' },

  { at: 101, style: 'note', emoji: 'infinity',
    title: 'Anyway.', body: 'The gifts never stop. Neither do the animals. Scroll forever if you like.' },
];
