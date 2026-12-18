import { expect, test } from "bun:test";
import { transform } from "./mapper.ts";

test("an `export default` layout keeps MDXContent the only default export", () => {
  const source =
    "export default function Layout(props) {\n  return props.children;\n}\n\n# Hi\n";
  const { text, mappings } = transform(source);
  expect(text.match(/export default/g)).toHaveLength(1);
  expect(text).toMatch(
    /const MDXLayout: \(props: .*\) => .* =function Layout\(props\)/,
  );
  const alias = mappings!.find((mapping) => mapping[4] === 2)!;
  expect(source.slice(alias[2], alias[2] + alias[3])).toBe("export default");
});

test("syntax errors are diagnostics at their position", () => {
  const source = "# Hi\n\n<Counter start={5\n";
  const [diagnostic] = transform(source).diagnostics!;
  expect(source.slice(diagnostic!.start)).toStartWith("<Counter");
});

test("front-matter errors are diagnostics, not crashes", () => {
  const [diagnostic] = transform("---\ntitle: [x\n---\n").diagnostics!;
  expect(diagnostic).toMatchObject({ start: 0 });
});
