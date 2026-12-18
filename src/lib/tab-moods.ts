// While the tab is in the background its title and favicon get sadder each time you leave,
// in one of three voices, and cheer up after a few rounds. Coming back restores the page's own.

const FLOWS = [
  [
    [
      "Hmm, where did you go?",
      "Taking a little break?",
      "Missed seeing you here",
    ],
    [
      "Getting a bit lonely over here",
      "Hope everything's okay",
      "You know I miss you",
    ],
    [
      "This is starting to feel weird",
      "Come on back when you can",
      "I get it, life's busy",
    ],
    [
      "Okay, now I'm just confused",
      "Are you coming back soon?",
      "This feels strange",
    ],
    [
      "I think I get the message",
      "Take your time, no rush",
      "I'll be here when you return",
    ],
    [
      "Oh hey, welcome back!",
      "Good to see you again",
      "Let's pick up where we left off",
    ],
  ],
  [
    ["Hey, stepped away for a sec?", "Everything alright?", "Just checking in"],
    [
      "Starting to wonder about you",
      "Hope you're not stuck somewhere",
      "You doing okay?",
    ],
    [
      "This is taking longer than expected",
      "Getting a little concerned",
      "You know how I worry",
    ],
    [
      "Okay, now I'm pacing a bit",
      "Should I be worried?",
      "Come back and tell me you're fine",
    ],
    [
      "I guess you need your space",
      "I'll try not to overthink it",
      "Take care of yourself first",
    ],
    [
      "There you are! All good?",
      "Glad you're back safe",
      "What's new with you?",
    ],
  ],
  [
    ["Out for a quick errand?", "Don't be gone too long", "I'll be right here"],
    [
      "Getting curious about what you're up to",
      "Having fun without me?",
      "Share the story later",
    ],
    [
      "Alright, this is taking forever",
      "You better have a good reason",
      "I'm starting to get impatient",
    ],
    [
      "Now I'm just being dramatic",
      "But seriously, where are you?",
      "This isn't funny anymore",
    ],
    [
      "Fine, I give up for now",
      "But don't make this a habit",
      "I'll try not to hold it against you",
    ],
    [
      "Oh! You came back!",
      "I knew you'd return eventually",
      "Now tell me everything",
    ],
  ],
] as const;

const EMOJI = [
  ["😔", "🥺", "😕"],
  ["😤", "😒", "🙄"],
  ["😠", "😤", "💢"],
  ["😵", "🤯", "🌀"],
  ["😔", "😞", "😴"],
  ["😊", "🙂", "✨"],
] as const;

const pick = <T>(list: readonly T[]) =>
  list[Math.floor(Math.random() * list.length)]!;

const emojiIcon = (emoji: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text x="50" y="55" text-anchor="middle" dominant-baseline="central" font-size="80">${emoji}</text></svg>`,
  )}`;

const mediaPlaying = () =>
  [...document.querySelectorAll<HTMLMediaElement>("audio, video")].some(
    (media) => !media.paused && !media.muted,
  );

export function startTabMoods() {
  const icon = document.querySelector<HTMLLinkElement>("link[rel=icon]");
  let leaves = 0;
  let flow = pick([0, 1, 2]);
  let timer = 0;
  let saved: { title: string; icon: string | undefined } | undefined;

  const restore = () => {
    clearInterval(timer);
    if (!saved) return;
    document.title = saved.title;
    if (icon && saved.icon) icon.href = saved.icon;
    saved = undefined;
  };

  const onChange = () => {
    if (!document.hidden) {
      restore();
      return;
    }
    if (mediaPlaying()) return;
    const stage = Math.min(Math.floor(leaves++ / 3), 5);
    const messages = FLOWS[flow]![stage]!;
    saved = { title: document.title, icon: icon?.href };
    let index = 0;
    document.title = messages[0];
    if (icon && Math.random() < 0.7) icon.href = emojiIcon(pick(EMOJI[stage]!));
    timer = window.setInterval(
      () => {
        index = (index + 1) % messages.length;
        document.title = messages[index]!;
      },
      2000 + Math.random() * 1000,
    );
    if (stage === 5) {
      leaves = 0;
      flow = pick([0, 1, 2]);
    }
  };

  document.addEventListener("visibilitychange", onChange);
  return () => {
    document.removeEventListener("visibilitychange", onChange);
    restore();
  };
}
