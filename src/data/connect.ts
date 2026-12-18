import type { BrandIcon } from "./icons";

export type SocialLink = {
  readonly name: string;
  readonly href: string;
  readonly description: string;
  /** `x` is drawn inline so it follows the text color. */
  readonly icon: BrandIcon | "x";
};

export const socials: readonly SocialLink[] = [
  {
    icon: "github",
    name: "GitHub",
    href: "https://github.com/rajaniraiyn",
    description: "CefSwift, jzon-rs, unffi, tsllvm, and upstream PRs.",
  },
  {
    icon: "linkedin",
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/rajaniraiyn/",
    description: "Work history at Abacus.AI, Portal, and Santa Browser.",
  },
  {
    icon: "x",
    name: "X (@rajaniraiyn)",
    href: "https://x.com/rajaniraiyn",
    description:
      "Notes on browsers, compilers, JS/TS runtimes, Rust perf, and agent harnesses.",
  },
  {
    icon: "rust",
    name: "crates.io",
    href: "https://crates.io/users/Rajaniraiyn",
    description: "Rust crates: jzon-rs, jzon-rs-serde, and jzon-rs-compat.",
  },
  {
    icon: "npm",
    name: "npm",
    href: "https://www.npmjs.com/~rajaniraiyn",
    description: "unffi, react-alien-signals, svelte-sound, and more.",
  },
  {
    icon: "dev-to",
    name: "Writing (DEV)",
    href: "https://dev.to/rajaniraiyn",
    description:
      "Articles on cross-platform UI, Electron internals, and dev tooling.",
  },
];
