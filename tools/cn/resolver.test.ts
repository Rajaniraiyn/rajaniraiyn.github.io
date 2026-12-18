import { expect, test } from "bun:test";
import { parseSync } from "vite";
import { createResolver } from "./resolver.ts";

const resolver = await createResolver(
  `${import.meta.dir}/../../src/styles.css`,
);
const run = (jsx: string) =>
  resolver.transform(`export const x = ${jsx};`, "test.tsx");

test("later classes win, decided from Tailwind's CSS", () => {
  expect(resolver.resolve(["p-2", "p-4"])).toEqual(["p-4"]);
  expect(resolver.resolve(["px-4", "p-2"])).toEqual(["p-2"]);
  expect(resolver.resolve(["p-2", "px-4"])).toEqual(["p-2", "px-4"]);
  expect(
    resolver.resolve(["p-2", "hover:p-4", "md:p-6", "data-open:p-8"]),
  ).toHaveLength(4);
  expect(resolver.resolve(["p-4!", "p-2"])).toEqual(["p-4!", "p-2"]);
  expect(resolver.resolve(["bg-red-500", "bg-blue-500", "text-white"])).toEqual(
    ["bg-blue-500", "text-white"],
  );
  expect(resolver.resolve(["ring-2", "shadow-md"])).toHaveLength(2);
  expect(resolver.resolve(["ring-2", "ring-4"])).toEqual(["ring-4"]);
  expect(resolver.resolve(["text-sm", "leading-6"])).toHaveLength(2);
  expect(resolver.resolve(["card", "p-2", "card-lg"])).toEqual([
    "card",
    "p-2",
    "card-lg",
  ]);
});

test("conflict-free attributes are left untouched", () => {
  expect(run(`<div class="p-2 hover:p-4 text-sm" />`).code).toBeNull();
  expect(run(`<div class={["p-2", { "hover:p-4": on() }]} />`).code).toBeNull();
  expect(run(`<div class={on() ? "p-2" : "p-4"} />`).code).toBeNull();
  expect(
    run(`<div class={(state) => state.open ? "p-2" : "p-4"} />`).code,
  ).toBeNull();
});

test("conflicting conditions become a precomputed decision tree", () => {
  expect(run(`<div class={["p-2", { "p-4": big() }]} />`).code).toContain(
    `class={((big()) ? "p-4" : "p-2")}`,
  );
  expect(run(`<div class={["px-4 text-sm", on && "p-2"]} />`).code).toContain(
    `((on) ? "text-sm p-2" : "px-4 text-sm")`,
  );
  const two = run(`<div class={["p-1", { "p-2": a(), "p-3": b() }]} />`).code;
  expect(two).toContain(
    `((a()) ? ((b()) ? "p-3" : "p-2") : ((b()) ? "p-3" : "p-1"))`,
  );
});

test("static conflicts are resolved and reported", () => {
  const result = run(`<div class="p-2 p-4 m-1" />`);
  expect(result.code).toContain(`class="p-4 m-1"`);
  expect(result.warnings[0]).toContain("conflicting classes");
});

test("classes it can't see are kept, and flagged next to the element's own utilities", () => {
  const result = run(`<div class={["p-2", { "p-4": big() }, props.class]} />`);
  expect(result.code).toContain(`[((big()) ? "p-4" : "p-2"), props.class]`);
  expect(result.warnings[0]).toContain("can't check props.class");
  expect(run(`<div class={["card", props.class]} />`).warnings).toEqual([]);
});

test("too many combinations is an error", () => {
  expect(() =>
    run(
      `<div class={{ "p-1": a, "p-2": b, "p-3": c, "p-4": d, "p-5": e, "p-6": f }} />`,
    ),
  ).toThrow("too many class combinations");
});

const withCn = (body: string, imported = "cn") =>
  resolver.transform(
    `import { ${imported} } from "@site/cn";\n${body}`,
    "test.tsx",
  );

test("cn() calls are precomputed, including conflicts", () => {
  expect(withCn(`const a = cn("p-2", "p-4 m-1");`).code).toContain(
    `const a = "p-4 m-1";`,
  );
  expect(withCn(`const a = cn("p-2", big() && "p-4");`).code).toContain(
    `const a = ((big()) ? "p-4" : "p-2");`,
  );
  expect(withCn(`const a = cn("p-2", { "m-1": on() });`).code).toContain(
    `const a = ("p-2" + ((on()) ? " m-1" : ""));`,
  );
});

test("cn() keeps a runtime join only for what it can't see", () => {
  const result = withCn(`const a = cn("p-2", big() && "p-4", props.class);`);
  expect(result.code).toContain(`cn(((big()) ? "p-4" : "p-2"), props.class)`);
  expect(result.warnings[0]).toContain("can't check props.class");
  expect(withCn(`const a = cn("card", props.class);`).code).toBeNull();
});

test("cn() inside ui-sdk class functions reads the component's state", () => {
  expect(
    withCn(`<Toggle class={(state) => cn("p-2", state.pressed && "p-4")} />;`)
      .code,
  ).toContain(`class={(state) => ((state.pressed) ? "p-4" : "p-2")}`);
});

test("only the imported cn is precomputed, under any local name", () => {
  expect(
    withCn(`const a = merge("p-2", "p-4");`, "cn as merge").code,
  ).toContain(`const a = "p-4";`);
  const local = `const cn = (...c) => c.join(" ");\nconst a = cn("p-2", "p-4");`;
  expect(resolver.transform(local, "test.tsx").code).toBeNull();
});

test("cn() nested in a class array is precomputed first", () => {
  expect(
    withCn(`<div class={["m-1", cn("p-2", big() && "p-4")]} />;`).code,
  ).toContain(`class={["m-1", ((big()) ? "p-4" : "p-2")]}`);
});

test("short-circuits nested conditions, factors shared prefix, and handles long variant chains", () => {
  // Inner condition must only run when the outer condition holds.
  const nested = withCn(
    `const a = cn("p-2", user ? (user.active ? "p-4" : "p-6") : "p-8");`,
  ).code!;
  expect(nested).toContain(
    `const a = ((user) ? ((user.active) ? "p-4" : "p-6") : "p-8");`,
  );
  const evalNested = new Function(
    "user",
    nested.replace(/^import.*\n/, "") + " return a;",
  );
  expect(evalNested(undefined)).toBe("p-8");
  expect(evalNested({ active: false })).toBe("p-6");
  expect(evalNested({ active: true })).toBe("p-4");

  // Shared base classes are emitted once, not duplicated per variant.
  const variants = withCn(
    `const a = cn("flex items-center", v === "a" ? "p-1" : v === "b" ? "p-2" : v === "c" ? "p-3" : v === "d" ? "p-4" : v === "e" ? "p-5" : v === "f" ? "p-6" : "p-7");`,
  ).code!;
  expect(variants.match(/flex items-center/g)).toHaveLength(1);

  // A later static class overriding an earlier condition collapses to a string.
  expect(withCn(`const a = cn("p-2", cond && "p-4", "p-2");`).code).toContain(
    `const a = "p-2";`,
  );
});

test("edge cases: variants, arbitrary values, important, logical properties", () => {
  const r = resolver.resolve;
  expect(r(["hover:focus:p-2", "focus:hover:p-4"])).toEqual([
    "focus:hover:p-4",
  ]);
  expect(r(["md:dark:p-2", "dark:md:p-4"])).toEqual(["dark:md:p-4"]);
  expect(r(["group-hover/item:p-2", "group-hover/item:p-4"])).toEqual([
    "group-hover/item:p-4",
  ]);
  expect(r(["group-hover/item:p-2", "group-hover/other:p-4"])).toHaveLength(2);
  expect(r(["*:p-2", "*:p-4"])).toEqual(["*:p-4"]);
  expect(r(["*:p-2", "p-4"])).toHaveLength(2);
  expect(r(["@md:p-2", "@md:p-4"])).toEqual(["@md:p-4"]);
  expect(r(["data-open:p-2", "data-[state=open]:p-4"])).toHaveLength(2);
  expect(r(["p-2", "p-[3px]"])).toEqual(["p-[3px]"]);
  expect(r(["px-2", "[padding:1rem]"])).toEqual(["[padding:1rem]"]);
  expect(r(["m-2", "-m-4"])).toEqual(["-m-4"]);
  expect(r(["text-lg", "text-sm/7"])).toEqual(["text-sm/7"]);
  expect(r(["!p-2", "p-4"])).toHaveLength(2);
  expect(r(["!p-2", "p-4!"])).toEqual(["p-4!"]);
  expect(r(["pl-2", "p-4"])).toEqual(["p-4"]);
  expect(r(["ps-2", "px-4"])).toEqual(["px-4"]);
  expect(r(["pl-2", "ps-4"])).toHaveLength(2);
  expect(r(["pl-2", "px-4"])).toHaveLength(2);
  expect(r(["top-0", "inset-2"])).toEqual(["inset-2"]);
  expect(r(["col-start-1", "col-span-2"])).toEqual(["col-span-2"]);
  expect(r(["w-2", "size-4"])).toEqual(["size-4"]);
  expect(r(["size-4", "w-2"])).toHaveLength(2);
  expect(r(["flex", "hidden"])).toEqual(["hidden"]);
  expect(r(["rounded-tl-lg", "rounded-md"])).toEqual(["rounded-md"]);
  expect(r(["ring-2", "ring-red-500"])).toHaveLength(2);
  expect(r(["card", "card"])).toEqual(["card"]);
});

test("edge cases: expressions", () => {
  expect(
    withCn(`const a = cn("p-2", x ? ["m-1", { "p-4": y }] : "p-3");`).code,
  ).toContain(`((x) ? ((y) ? "m-1 p-4" : "p-2 m-1") : "p-3")`);
  expect(
    withCn(`const a = cn("p-2", 1, 0, false, null, true, ("m-1" as string));`)
      .code,
  ).toContain(`const a = "p-2 1 m-1";`);
  expect(
    withCn(`const a = cn("p-2", x ? props.class : "p-4");`).code,
  ).toContain(`cn(((x) ? "p-2" : "p-4"), ((x)) ? props.class : undefined)`);
  expect(withCn(`const a = cn({ ...rest, "p-4": on });`).code).toContain(
    `cn(((on) ? "p-4" : ""), { ...rest })`,
  );
});

test("compiled MDX output and non-ASCII source", () => {
  const mdx = `import { cn } from "@site/cn";\nexport default () => <p class={["p-2", { "p-4": big }]}>é</p>;`;
  expect(resolver.transform(mdx, "/x/post.mdx?pick=$css").code).toContain(
    `((big) ? "p-4" : "p-2")`,
  );
  const unicode = `const é = "ü";\nexport const x = <div class={["p-2", { "p-4": on }]} />;`;
  expect(resolver.transform(unicode, "u.tsx").code).toContain(
    `const é = "ü";\nexport const x = <div class={((on) ? "p-4" : "p-2")} />;`,
  );
});

test("object members it can't read stay valid one-member objects", () => {
  const source = `const a = cn("p-2", { [k]: on, get g() { return 1; }, m() {}, "p-4": big });`;
  const { code } = withCn(source);
  expect(code).toContain(
    `cn(((big) ? "p-4" : "p-2"), { [k]: on }, { get g() { return 1; } }, { m() {} })`,
  );
  expect(parseSync("x.tsx", code!).errors).toEqual([]);
  const jsx = run(`<div class={["p-2", { [k]: on, "p-4": big }]} />`).code;
  expect(jsx).toContain(`[((big) ? "p-4" : "p-2"), { [k]: on }]`);
  expect(parseSync("x.tsx", jsx!).errors).toEqual([]);
});

test("classes in every branch of nested conditions are checked", () => {
  expect(
    run(`<div class={[x ? (y ? "card" : "p-2") : "card", props.class]} />`)
      .warnings[0],
  ).toContain("can't check props.class");
  expect(() =>
    withCn(
      `const a = cn(x ? (y ? "card" : "p-2") : "card", a && "card", b && "card", c && "card", d && "card", e && "p-4");`,
    ),
  ).toThrow("too many class combinations");
});
