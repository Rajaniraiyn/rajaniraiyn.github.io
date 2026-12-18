/** A run of the about text: plain, bold, or highlighted. The first highlight is the game's summit. */
export type AboutRun = string | { strong: string } | { highlight: string };

export const about: readonly (readonly AboutRun[])[] = [
  [
    "I’m ",
    { strong: "Rajaniraiyn (Raj)" },
    ". I build software ",
    { highlight: "from the engine up" },
    ": browsers, runtimes, compilers, and dev tools underneath, and fast, carefully made interfaces on top. Lately that means AI coding agents and ",
    { highlight: "the evals that keep them honest" },
    ".",
  ],
  [
    "On the web I work below the framework too: design systems, interaction and motion, profiling, bundle size, and custom build and rendering setups. I use whatever language the problem needs; most days that’s TypeScript, Rust, or C++.",
  ],
];
