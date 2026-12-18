import { describe, expect, test } from "bun:test";
import { transform as compileSolid } from "@solidjs/compiler";
import { mdxToJs } from "satteri";
import type { EnvironmentModuleNode, HotUpdateOptions } from "vite";
import { MdxError, parseFrontmatter, readFrontmatter } from "./frontmatter.ts";
import { compile, mdx, staticElements } from "./vite.ts";

const post = `---
title: Post
date: 2026-11-24
---

import * as UI from "./ui";

# Hi {1 + 1}

<UI.Card class="p-4">
  **bold**, \`code\` and {"<_components.h1>"}
</UI.Card>

| a | b |
|:-|-:|
| 1 | 2 |

\`\`\`js
const a = 1;
\`\`\`
`;

describe("compile", () => {
  const code = compile(post);

  test("Markdown elements become plain tags, user JSX stays", () => {
    expect(code.replace('{"<_components.h1>"}', "")).not.toMatch(/_components/);
    expect(code).toContain("<h1>");
    expect(code).toContain("<strong>");
    expect(code).toContain('<UI.Card class="p-4">');
    expect(code).toContain('{"<_components.h1>"}');
  });

  test("Solid attribute names", () => {
    expect(code).toContain('<code class="language-js">');
    expect(code).toContain('style={{ "text-align": "right" }}');
  });

  test("exports front-matter as frontmatter and route.info", () => {
    expect(code).toContain(
      'export const frontmatter = {"title":"Post","date":"2026-11-24"};',
    );
    expect(code).toContain("export const route = { info: frontmatter };");
  });

  test("Solid compiles Markdown to static templates", () => {
    const out = compileSolid(code, {
      filename: "post.jsx",
      generate: "dom",
    }).code;
    expect(out).toContain("_$template(`<h1>Hi ");
    expect(out).toContain("<code class=language-js>");
    expect(out).toContain("text-align:right");
    expect(out).toContain("<table><thead><tr><th");
  });

  test("an `export default` layout wraps the content", () => {
    const code = compile(
      "export default function Layout(props) { return <main>{props.children}</main> }\n\n# Hi\n",
    );
    expect(code).toContain("const MDXLayout = function Layout(props)");
    expect(code).toContain("<h1>");
  });
});

describe("staticElements", () => {
  test("keeps _components when components come from props", () => {
    const { code } = mdxToJs("<Missing />\n\n# Hi\n", { jsx: true });
    const out = staticElements(code);
    expect(out).toContain("const { Missing } = _components;");
    expect(out).toContain("const _components = Object.assign(");
    expect(out).toContain("<h1>");
  });

  test("leaves other member expressions alone", () => {
    const code =
      "const a = <x._components.h1 />, b = <_components.Foo />, c = <_components.h1 />;";
    expect(staticElements(code)).toBe(
      "const a = <x._components.h1 />, b = <_components.Foo />, c = <h1 />;",
    );
  });
});

describe("errors", () => {
  const error = (run: () => unknown) => {
    try {
      run();
    } catch (error) {
      if (!(error instanceof MdxError)) throw error;
      const { message, line, column } = error;
      return { message, line, column };
    }
    throw new Error("expected an error");
  };

  test("MDX syntax errors have the source position", () => {
    expect(error(() => compile("# Hi\n\n<Counter start={5\n"))).toMatchObject({
      line: 3,
      column: 1,
      message: expect.stringContaining("Unexpected character after `<`"),
    });
  });

  test("front-matter errors point at the block", () => {
    const bad = "---\ntitle: [x\n---\n\n# Hi\n";
    expect(error(() => compile(bad))).toMatchObject({ line: 1, column: 1 });
    expect(error(() => readFrontmatter(bad)).message).toStartWith(
      "Front-matter: ",
    );
    expect(error(() => readFrontmatter("---\n- a\n---\n")).message).toBe(
      "Front-matter must be a mapping of keys to values.",
    );
  });
});

describe("readFrontmatter", () => {
  test.each([
    ["yaml", "---\ntitle: A\n---\n# A\n"],
    ["toml", '+++\ntitle = "A"\n+++\n# A\n'],
    ["crlf", "---\r\ntitle: A\r\n---\r\n# A\r\n"],
    ["fence spaces", "---  \ntitle: A\n---\t\n"],
    ["only front-matter", "---\ntitle: A\n---"],
    ["empty", "---\n---\n# A\n"],
    ["none", "# A\n\n---\n\ntitle: B\n\n---\n"],
    ["not at the start", "\n---\ntitle: A\n---\n"],
  ])("agrees with the compiler: %s", (_, source) => {
    const { frontmatter } = mdxToJs(source, { jsx: true });
    expect(readFrontmatter(source)).toEqual(parseFrontmatter(frontmatter));
  });

  test("ignores errors in the body", () => {
    expect(readFrontmatter("---\ntitle: A\n---\n\n<Broken\n")).toEqual({
      title: "A",
    });
  });
});

describe("plugin", () => {
  const plugin = mdx();
  const context = (environment = "client") => ({
    environment: { name: environment },
    error(message: string, at: { line: number; column: number }) {
      throw Object.assign(new Error(message), { at });
    },
  });
  const run = (source: string, id: string) =>
    plugin.transform.handler.call(context() as never, source, id);
  const file = "/site/post.mdx";

  test("?pick=route is just route.info", () => {
    expect(run(post, `${file}?pick=route`)).toBe(
      'export const route = { info: {"title":"Post","date":"2026-11-24"} };',
    );
  });

  test("errors go through this.error with a 0-based column", () => {
    expect(() => run("# Hi\n\n<Counter start={5\n", file)).toThrow(
      expect.objectContaining({ at: { line: 3, column: 0 } }),
    );
  });

  const mod = (id: string) =>
    ({ id, file: id.split("?")[0] }) as EnvironmentModuleNode;
  const pick = mod(`${file}?pick=route`);
  const page = mod(`${file}?pick=$css`);
  const css = mod("/site/styles.css");
  const hot = (type: HotUpdateOptions["type"], source: string) =>
    plugin.hotUpdate.call(
      context() as never,
      {
        type,
        file,
        modules: [pick, page, css],
        read: () => source,
      } satisfies Partial<HotUpdateOptions> as never,
    );

  test("a body edit keeps ?pick=route, a front-matter edit updates it", async () => {
    run(post, pick.id!);
    expect(await hot("update", post.replace("# Hi", "# Ho"))).toEqual([
      page,
      css,
    ]);
    expect(
      await hot("update", post.replace("title: Post", "title: New")),
    ).toBeUndefined();
  });

  test("adding or removing a post leaves its modules to the route manifest", async () => {
    expect(await hot("delete", "")).toEqual([css]);
    expect(await hot("create", post)).toEqual([css]);
  });
});
