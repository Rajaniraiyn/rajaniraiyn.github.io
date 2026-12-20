import type { BrandIcon } from "./icons";

export type SocialLink = {
  readonly name: string;
  readonly href: string;
  /** A few words on what is there. */
  readonly description: string;
  /** `x` is drawn inline so it follows the text color. */
  readonly icon: BrandIcon | "x";
};

export const socials: readonly SocialLink[] = [
  {
    icon: "github",
    name: "GitHub",
    href: "https://github.com/rajaniraiyn",
    description: "Code and upstream PRs",
  },
  // Hidden for now.
  // {
  //   icon: "github",
  //   name: "GitHub Sponsors",
  //   href: "https://github.com/sponsors/Rajaniraiyn",
  //   description: "Support the open source work",
  // },
  {
    icon: "linkedin",
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/rajaniraiyn/",
    description: "Work history",
  },
  {
    icon: "x",
    name: "X (@rajaniraiyn)",
    href: "https://x.com/rajaniraiyn",
    description: "Short notes",
  },
  {
    icon: "rust",
    name: "crates.io",
    href: "https://crates.io/users/Rajaniraiyn",
    description: "Rust crates",
  },
  {
    icon: "npm",
    name: "npm",
    href: "https://www.npmjs.com/~rajaniraiyn",
    description: "Packages",
  },
  {
    icon: "dev-to",
    name: "Writing (DEV)",
    href: "https://dev.to/rajaniraiyn",
    description: "Articles",
  },
];
