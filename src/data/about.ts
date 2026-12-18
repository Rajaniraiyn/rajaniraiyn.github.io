/** A run of text, or a phrase drawn with a marker. */
export type AboutPart = string | { mark: string };

/** The about paragraphs, as written, with two phrases marked. The first one is the game's summit. */
export const about: readonly (readonly AboutPart[])[] = [
  [
    "Hey, I’m Raj. I like building the parts of software most people never see, like ",
    { mark: "browsers, runtimes, compilers and dev tools" },
    ", and then making the part they do see feel fast and right. Lately I’ve been working on AI coding agents, and on figuring out how to tell whether they’re actually any good.",
  ],
  [
    "On the web I’m happy to ",
    { mark: "go below the framework" },
    ". I’ve built design systems and custom build and rendering setups, and spent a lot of time profiling and cutting bundle size. I don’t stick to one language; most days it’s TypeScript, Rust or C++.",
  ],
];
