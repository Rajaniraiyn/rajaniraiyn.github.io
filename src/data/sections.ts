// Home page section headings and their one-line descriptions.
export const sections = {
  work: { title: "Work Experience" },
  projects: {
    title: "Shipped Open Source",
    description:
      "Libraries and CLIs I maintain, with published packages or benchmarks.",
  },
  lab: {
    title: "Systems Lab & Explorations",
    description:
      "Side projects that each test one idea, like AOT compilers, UI runtimes for every OS, agent daemons and type-level proofs in Rust.",
  },
  upstream: {
    title: "Upstream Ecosystem",
    description:
      "Merged PRs and bug fixes in other people’s UI runtimes, desktop frameworks, routers, and Rust crates.",
  },
  stack: { title: "Stack" },
  connect: { title: "Connect" },
} as const;
