import { mdxToMdast, type Frontmatter } from "satteri";

export class MdxError extends Error {
  readonly line: number;
  readonly column: number;
  constructor(message: string, line = 1, column = 1) {
    super(message);
    this.line = line;
    this.column = column;
  }

  /** Sätteri puts the position in the message, as a `line:column: ` prefix. */
  static from(error: unknown) {
    if (error instanceof MdxError) return error;
    const message = error instanceof Error ? error.message : String(error);
    const at = /^(\d+):(\d+): /.exec(message);
    return at
      ? new MdxError(message.slice(at[0].length), Number(at[1]), Number(at[2]))
      : new MdxError(message);
  }
}

export function parseFrontmatter(
  frontmatter: Frontmatter | null,
): Record<string, unknown> {
  if (!frontmatter) return {};
  const parse = frontmatter.kind === "yaml" ? Bun.YAML.parse : Bun.TOML.parse;
  let data: unknown;
  try {
    data = parse(frontmatter.value);
  } catch (error) {
    throw new MdxError(`Front-matter: ${MdxError.from(error).message}`);
  }
  if (data == null) return {};
  if (typeof data !== "object" || Array.isArray(data))
    throw new MdxError("Front-matter must be a mapping of keys to values.");
  return data as Record<string, unknown>;
}

const BLOCK = /^﻿?(---|\+\+\+)[ \t]*\r?\n(?:[^]*?\r?\n)??\1[ \t]*(?:\r?\n|$)/;

// Parses only the block, so a body error doesn't break the route manifest.
export function readFrontmatter(source: string) {
  const block = BLOCK.exec(source)?.[0];
  const first = block && mdxToMdast(block, { position: false }).children[0];
  return parseFrontmatter(
    first && (first.type === "yaml" || first.type === "toml")
      ? { kind: first.type, value: first.value }
      : null,
  );
}
