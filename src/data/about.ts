/** A run of the about text: plain, bold, or highlighted (a carpet platform in the game). */
export type AboutRun = string | { strong: string } | { highlight: string };

export const about: readonly (readonly AboutRun[])[] = [
  [
    "I’m ",
    { strong: "Rajaniraiyn (Raj)" },
    ". I build client software from the OS up: ",
    {
      highlight:
        "native Chromium and VS Code forks, desktop apps, and OS integrations",
    },
    ", plus compilers, native FFI runtimes, developer CLIs, and ",
    { highlight: "AI agent harnesses" },
    ".",
  ],
  [
    "Most days I’m in ",
    {
      highlight:
        "large C++/Rust codebases, SIMD kernels, and native OS bridges",
    },
    ", but I care just as much about ",
    { highlight: "interaction & design engineering" },
    ": design systems, animated browser chrome, flicker-free terminal renderers, and ",
    { highlight: "fine-grained reactive UI" },
    ".",
  ],
  [
    "At ",
    { strong: "Abacus.AI" },
    " I work on the shared Rust/TS coding-agent runtime behind our CLI, VS Code fork, extension, and desktop app, along with its terminal renderer, shell sandbox, and release pipeline. Before that I was ",
    { highlight: "Founding Engineer at Portal" },
    " and worked in the ",
    { highlight: "Chromium C++ tree at Santa Browser" },
    ".",
  ],
];
