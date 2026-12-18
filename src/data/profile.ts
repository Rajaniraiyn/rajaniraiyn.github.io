import synced from "./synced.json";

export interface JourneyLink {
  readonly label: string;
  readonly href: string;
}

export interface JourneyStep {
  readonly id: string;
  readonly company: string;
  readonly role: string;
  readonly period: string;
  readonly summary: string;
  readonly highlights: readonly string[];
  readonly links: readonly JourneyLink[];
}

export interface Project {
  readonly name: string;
  readonly repo: string;
  readonly url: string;
  readonly site?: string;
  readonly stack: string;
  readonly summary: string;
}

export interface Contribution {
  readonly project: string;
  readonly url: string;
  readonly summary: string;
}

export const about =
  "Generalist builder of software and intelligent systems. I care about fast interfaces, browsers, desktop apps, developer tools, and the systems underneath them.";

export const journey: readonly JourneyStep[] = [
  {
    id: "abacus",
    company: "Abacus.AI",
    role: "Machine Learning Platform Engineer",
    period: "Mar 2026 – Present",
    summary:
      "Client-side apps engineering: bot.abacus.ai desktop app, desktop.abacus.ai, redesigns, CLI, and VS Code extension.",
    highlights: [
      "Desktop apps and redesigns across desktop.abacus.ai and bot.abacus.ai.",
      "AbacusAI CLI (Rust core + TypeScript TUI) and VS Code extension on one shared agent runtime.",
    ],
    links: [
      { label: "desktop.abacus.ai", href: "https://desktop.abacus.ai" },
      { label: "bot.abacus.ai", href: "https://bot.abacus.ai" },
      { label: "abacus.ai", href: "https://abacus.ai" },
    ],
  },
  {
    id: "portal",
    company: "Portal",
    role: "Founding Engineer",
    period: "Dec 2023 – Mar 2026",
    summary:
      "AI browser built from scratch — RAG, multi-agent tasks, Portal Search, and vision-based computer control.",
    highlights: [
      "React and SolidJS UI, design system, and custom Electron, Playwright, and native addon forks.",
      "Multi-provider inference SDK with parallel tool calling and local Ollama/llama.cpp fallbacks; migrated 15K+ users to Supabase Postgres with zero downtime.",
    ],
    links: [{ label: "portal.so", href: "https://portal.so" }],
  },
  {
    id: "santa",
    company: "Santa Browser",
    role: "Software Developer · Intern",
    period: "Jan 2022 – Dec 2023",
    summary:
      "Chromium fork across Windows and Android (50K+ downloads): new tab page, settings, and ad blocking.",
    highlights: [
      "Cut new-tab load time by 13%, shipped the rewards dashboard and search extensions, and set up Playwright E2E tests.",
      "Prototyped the first Electron browser during internship before moving into Chromium C++.",
    ],
    links: [{ label: "santabrowser.com", href: "https://santabrowser.com" }],
  },
];

export const projects: readonly Project[] = [
  {
    name: "jzon-rs",
    repo: "jzon-rs",
    url: "https://github.com/Rajaniraiyn/jzon-rs",
    stack: "Rust",
    summary:
      "Zero-copy JSON serialization with compile-time generated typed parsers.",
  },
  {
    name: "windows11",
    repo: "windows11",
    url: "https://github.com/Rajaniraiyn/windows11",
    site: "https://rajaniraiyn.github.io/windows11",
    stack: "HTML · CSS · JS",
    summary: "Windows 11 desktop recreated in plain HTML, CSS, and JS.",
  },
  {
    name: "awesome-electron-browsers",
    repo: "awesome-electron-browsers",
    url: "https://github.com/Rajaniraiyn/awesome-electron-browsers",
    stack: "Curated",
    summary: "Curated index of web browsers built on Electron.",
  },
  {
    name: "react-alien-signals",
    repo: "react-alien-signals",
    url: "https://github.com/Rajaniraiyn/react-alien-signals",
    site: "https://rajaniraiyn.github.io/react-alien-signals/",
    stack: "TypeScript",
    summary: "Concurrency-safe React state built on Alien Signals.",
  },
  {
    name: "svelte-sound",
    repo: "svelte-sound",
    url: "https://github.com/Rajaniraiyn/svelte-sound",
    site: "https://rajaniraiyn.github.io/svelte-sound/",
    stack: "TypeScript",
    summary: "Svelte actions for playing interaction sounds on DOM events.",
  },
  {
    name: "CefSwift",
    repo: "CefSwift",
    url: "https://github.com/Rajaniraiyn/CefSwift",
    stack: "Swift",
    summary: "Embed Chromium in macOS SwiftUI and AppKit apps via SwiftPM.",
  },
  {
    name: "raj-browser",
    repo: "raj-browser",
    url: "https://github.com/Rajaniraiyn/raj-browser",
    stack: "TypeScript",
    summary: "UI- and privacy-focused desktop web browser built on Electron.",
  },
  {
    name: "rtube",
    repo: "rtube",
    url: "https://github.com/Rajaniraiyn/rtube",
    stack: "Svelte",
    summary: "Lightweight YouTube video player and downloader.",
  },
];

export const starsOf = (repo: string): number | undefined => {
  const map = synced.github.stars as Record<string, number | undefined>;
  const count = map[repo];
  return count && count >= 10 ? count : undefined;
};

export const contributions: readonly Contribution[] = [
  {
    project: "agent-squad",
    url: "https://github.com/2FastLabs/agent-squad/pull/111",
    summary: "OpenAI integrations & conversation storage",
  },
  {
    project: "assistant-ui",
    url: "https://github.com/assistant-ui/assistant-ui/pull/597",
    summary: "live responses & controls",
  },
  {
    project: "boltffi",
    url: "https://github.com/boltffi/boltffi/pull/249",
    summary: "native Java integration",
  },
];
