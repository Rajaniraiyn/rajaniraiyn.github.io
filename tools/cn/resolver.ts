import { readFileSync } from "node:fs";
import { dirname } from "node:path";
import { __unstable__loadDesignSystem } from "@tailwindcss/node";
import {
  transform as parseCss,
  type Declaration,
  type Rule,
  type Selector,
  type TokenOrValue,
} from "lightningcss";
import MagicString from "magic-string";
import { parseSync, Visitor, type ESTree } from "vite";
import webref from "@webref/css/css.json" with { type: "json" };

const MAX_CONDITIONS = 5;

class TooManyBranches extends Error {}

type Tree =
  | { kind: "leaf"; classes: string[] }
  | { kind: "branch"; test: Span; yes: Tree; no: Tree };

type Span = { readonly start: number; readonly end: number };
type Path = readonly { test: Span; on: boolean }[];
type Opaque = { kind: "opaque"; node: Span; path: Path; property?: true };
type Slot =
  | { kind: "static"; classes: string[] }
  | Opaque
  | { kind: "choice"; test: Span; yes: Slot[]; no: Slot[] };

type PropertySpec = {
  name: string;
  longhands?: string[];
  logicalPropertyGroup?: string;
};
const properties = new Map(
  (webref.properties as PropertySpec[]).map((p) => [p.name, p]),
);
const leaves = (name: string): string[] => {
  const longhands = properties.get(name)?.longhands;
  return longhands?.length ? longhands.flatMap(leaves) : [name];
};
// A single side only overrides itself; all physical or all logical sides override any member.
const groups = new Map<string, { physical: string[]; logical: string[] }>();
const groupOf = new Map<string, string>();
for (const [name, spec] of properties) {
  const group = spec.logicalPropertyGroup;
  if (!group || spec.longhands?.length) continue;
  let entry = groups.get(group);
  if (!entry) {
    const physical = properties.has(group) ? leaves(group) : [];
    groups.set(group, (entry = { physical, logical: [] }));
    for (const side of physical) groupOf.set(side, group);
  }
  entry.logical.push(name);
  groupOf.set(name, group);
}
const covered = (leaf: string, by: Set<string>) => {
  if (by.has(leaf)) return true;
  const group = groups.get(groupOf.get(leaf) ?? "");
  return (
    !!group &&
    [group.physical, group.logical].some(
      (sides) => sides.length > 0 && sides.every((side) => by.has(side)),
    )
  );
};

type Keys = Map<string, Set<string>>;

const usesTailwindVariables = (tokens: TokenOrValue[]): boolean =>
  tokens.some(
    (token) =>
      (token.type === "var" && token.value.name.ident.startsWith("--tw-")) ||
      (token.type === "function" &&
        usesTailwindVariables(token.value.arguments)),
  );

function keysOf(name: string, css: string): Keys {
  const keys: Keys = new Map();
  const add = (context: string, property: string) => {
    let set = keys.get(context);
    if (!set) keys.set(context, (set = new Set()));
    for (const leaf of leaves(property)) set.add(leaf);
  };
  // The class itself becomes `&` (also inside :is()/:where()), and each compound
  // is sorted, so `:hover:focus` equals `:focus:hover`.
  const selectorKey = (selector: Selector): string => {
    const compounds: string[][] = [[]];
    for (const part of selector) {
      if (part.type === "combinator")
        compounds.push([JSON.stringify(part)], []);
      else
        compounds
          .at(-1)!
          .push(
            part.type === "class" && part.name === name
              ? "&"
              : JSON.stringify(part, (key, value) =>
                  key === "selectors" ? value.map(selectorKey) : value,
                ),
          );
    }
    return compounds.map((compound) => compound.sort().join("")).join(" ");
  };
  const declarations = (list: Declaration[] = [], context: string) => {
    for (const declaration of list) {
      if (declaration.property === "custom")
        add(context, declaration.value.name);
      else if (declaration.property === "unparsed") {
        // Values only composing Tailwind's own variables (box-shadow from ring and
        // shadow, translate from x and y) don't conflict; those variables do.
        if (!usesTailwindVariables(declaration.value.value))
          add(context, declaration.value.propertyId.property);
      } else add(context, declaration.property);
    }
  };
  const walk = (rules: Rule[], atRules: string[]) => {
    const at = [...atRules].sort().join("|");
    for (const rule of rules) {
      if (rule.type === "style") {
        const { selectors, declarations: block, rules: nested } = rule.value;
        for (const selector of selectors) {
          const base = `${at}|${selectorKey(selector)}`;
          declarations(block?.declarations, base);
          declarations(block?.importantDeclarations, `${base}!`);
        }
        walk(nested ?? [], atRules);
      } else if (
        rule.type !== "page" &&
        rule.type !== "font-feature-values" &&
        "value" in rule &&
        rule.value &&
        "rules" in rule.value
      ) {
        const { rules: inner, loc, ...prelude } = rule.value;
        walk(inner, [
          ...atRules,
          JSON.stringify([rule.type, prelude], (key, value) =>
            key === "loc" ? undefined : value,
          ),
        ]);
      }
    }
  };
  parseCss({
    filename: "class.css",
    code: Buffer.from(css),
    visitor: { StyleSheet: (sheet) => walk(sheet.rules, []) },
  });
  return keys;
}

export async function createResolver(stylesheet: string) {
  const design = await __unstable__loadDesignSystem(
    readFileSync(stylesheet, "utf8"),
    { base: dirname(stylesheet) },
  );
  const cache = new Map<string, Keys>();
  const keys = (name: string) => {
    let found = cache.get(name);
    if (!found) {
      const css = design.candidatesToCss([name])[0];
      cache.set(name, (found = css ? keysOf(name, css) : new Map()));
    }
    return found;
  };

  const replaces = (later: string, earlier: string) => {
    const a = keys(earlier);
    const b = keys(later);
    if (a.size === 0) return false;
    for (const [context, leafs] of a) {
      const by = b.get(context);
      if (!by || ![...leafs].every((leaf) => covered(leaf, by))) return false;
    }
    return true;
  };

  const resolve = (classes: string[]) =>
    classes.filter(
      (name, i) =>
        !classes
          .slice(i + 1)
          .some((later) => later === name || replaces(later, name)),
    );

  return {
    resolve,
    transform: (code: string, filename: string) =>
      transformCode(code, filename, resolve, (name) => keys(name).size > 0),
  };
}

function transformCode(
  code: string,
  filename: string,
  resolve: (classes: string[]) => string[],
  isUtility: (name: string) => boolean,
) {
  // Nothing to resolve without a class attribute or a cn import: skip the parse.
  if (!code.includes("class") && !code.includes("@site/cn"))
    return { code: null, map: null, warnings: [] };
  const path = filename.split("?")[0]!;
  // Oxc infers the language from the extension; MDX compiles to JSX.
  const { program } = parseSync(
    path,
    code,
    path.endsWith(".mdx") ? { lang: "jsx" } : {},
  );
  const out = new MagicString(code);
  const warnings: string[] = [];
  // Exit visitors run inner nodes first, so copied text already has their edits.
  const text = (node: Span) => out.slice(node.start, node.end);
  const split = (value: string) => value.split(/\s+/).filter(Boolean);
  const where = (node: Span) =>
    `${path}:${code.slice(0, node.start).split("\n").length}`;
  const cnNames = new Set<string>();

  const slotsOf = (node: ESTree.Argument, path: Path): Slot[] =>
    (node.type !== "SpreadElement" && evaluate(node, path)) || [
      { kind: "opaque", node, path },
    ];
  const evaluate = (node: ESTree.Expression, path: Path): Slot[] | null => {
    switch (node.type) {
      case "Literal":
        // cn/clsx semantics: strings and non-zero numbers are classes; booleans and null aren't.
        if (typeof node.value === "string")
          return [{ kind: "static", classes: split(node.value) }];
        if (node.value instanceof RegExp)
          return [{ kind: "opaque", node, path }];
        return node.value && node.value !== true
          ? [{ kind: "static", classes: [String(node.value)] }]
          : [];
      case "TemplateLiteral":
        return node.expressions.length === 0
          ? [
              {
                kind: "static",
                classes: split(node.quasis[0]!.value.cooked ?? ""),
              },
            ]
          : [{ kind: "opaque", node, path }];
      case "Identifier":
        return node.name === "undefined"
          ? []
          : [{ kind: "opaque", node, path }];
      case "ParenthesizedExpression":
      case "TSAsExpression":
      case "TSSatisfiesExpression":
      case "TSNonNullExpression":
        return evaluate(node.expression, path);
      case "ArrayExpression":
        return node.elements.flatMap((element) =>
          element ? slotsOf(element, path) : [],
        );
      case "ObjectExpression":
        return node.properties.map((property): Slot => {
          const opaque = {
            kind: "opaque",
            node: property,
            path,
            property: true,
          } as const;
          if (
            property.type !== "Property" ||
            property.computed ||
            property.kind !== "init" ||
            property.method
          )
            return opaque;
          const { key } = property;
          const name =
            key.type === "Identifier"
              ? key.name
              : key.type === "Literal" &&
                  (typeof key.value === "string" ||
                    typeof key.value === "number")
                ? String(key.value)
                : null;
          return name === null
            ? opaque
            : {
                kind: "choice",
                test: property.value,
                yes: [{ kind: "static", classes: split(name) }],
                no: [],
              };
        });
      case "LogicalExpression":
        if (node.operator !== "&&") return [{ kind: "opaque", node, path }];
        return [
          {
            kind: "choice",
            test: node.left,
            yes: slotsOf(node.right, [...path, { test: node.left, on: true }]),
            no: [],
          },
        ];
      case "ConditionalExpression":
        return [
          {
            kind: "choice",
            test: node.test,
            yes: slotsOf(node.consequent, [
              ...path,
              { test: node.test, on: true },
            ]),
            no: slotsOf(node.alternate, [
              ...path,
              { test: node.test, on: false },
            ]),
          },
        ];
      case "ArrowFunctionExpression":
      case "FunctionExpression":
        return null;
      default:
        return [{ kind: "opaque", node, path }];
    }
  };

  const emit = (at: Span, slots: Slot[], cn?: string) => {
    // Collects all static classes reachable in the tree (used for warning / conflict checks).
    const statics = new Set<string>();
    const opaque: Opaque[] = [];
    const collect = (list: Slot[]) => {
      for (const slot of list) {
        if (slot.kind === "static")
          for (const name of slot.classes) statics.add(name);
        else if (slot.kind === "opaque") opaque.push(slot);
        else {
          collect(slot.yes);
          collect(slot.no);
        }
      }
    };
    collect(slots);
    const all = [...statics];

    // Check total expanded leaves (rather than raw condition count) so mutually exclusive
    // variant chains (`a ? x : b ? y : ...`) stay linear while intersecting toggles still cap at 2^MAX_CONDITIONS.
    const maxLeaves = 1 << MAX_CONDITIONS;
    let leafCount = 0;
    let conflicts = false;
    const build = (list: readonly Slot[], acc: string[]): Tree => {
      for (let i = 0; i < list.length; i++) {
        const slot = list[i]!;
        if (slot.kind === "static") {
          acc = acc.concat(slot.classes);
        } else if (slot.kind === "choice") {
          const rest = list.slice(i + 1);
          const yes = build([...slot.yes, ...rest], acc);
          const no = build([...slot.no, ...rest], acc);
          return sameTree(yes, no)
            ? yes
            : { kind: "branch", test: slot.test, yes, no };
        }
      }
      if (++leafCount > maxLeaves) throw new TooManyBranches();
      const resolved = resolve(acc);
      if (resolved.join(" ") !== [...new Set(acc)].join(" ")) conflicts = true;
      return { kind: "leaf", classes: resolved };
    };

    const sameTree = (a: Tree, b: Tree): boolean => {
      if (a.kind !== b.kind) return false;
      if (a.kind === "leaf" && b.kind === "leaf")
        return (
          a.classes.length === b.classes.length &&
          a.classes.every((name, i) => name === b.classes[i])
        );
      return (
        a.kind === "branch" &&
        b.kind === "branch" &&
        text(a.test) === text(b.test) &&
        sameTree(a.yes, b.yes) &&
        sameTree(a.no, b.no)
      );
    };

    const unseen = opaque.map(({ node, path, property }) => {
      const value = property ? `{ ${text(node)} }` : text(node);
      if (!path.length) return value;
      const guard = path
        .map(({ test, on }) => `${on ? "" : "!"}(${text(test)})`)
        .join(" && ");
      return `(${guard}) ? ${value} : undefined`;
    });
    if (opaque.length && all.some(isUtility))
      warnings.push(
        `${where(at)}: can't check ${opaque.map(({ node }) => text(node)).join(", ")} for conflicts with this element's own utilities; put the element's look in @layer components instead`,
      );

    let tree: Tree;
    try {
      tree = build(slots, []);
    } catch (error) {
      if (!(error instanceof TooManyBranches)) throw error;
      // Too many combinations to expand: fine unless something would need merging.
      if (
        all.some((a, i) =>
          all
            .slice(i + 1)
            .some(
              (b) => resolve([a, b]).length < 2 || resolve([b, a]).length < 2,
            ),
        )
      )
        throw new Error(
          `${where(at)}: too many class combinations (max ${maxLeaves}) to resolve at build time; use state variants (data-*: / aria-*:) instead`,
        );
      return;
    }

    if (
      !conflicts &&
      (cn === undefined || (tree.kind === "leaf" && opaque.length))
    )
      return;

    // Factor out common prefix tokens shared by every leaf so base utilities
    // aren't duplicated across branches.
    const allLeaves = (node: Tree): string[][] =>
      node.kind === "leaf"
        ? [node.classes]
        : [...allLeaves(node.yes), ...allLeaves(node.no)];
    const leafLists = allLeaves(tree);
    let prefixLen = 0;
    if (leafLists.length > 1) {
      const first = leafLists[0]!;
      while (
        prefixLen < first.length &&
        leafLists.every((list) => list[prefixLen] === first[prefixLen])
      )
        prefixLen++;
    }
    const prefix = prefixLen ? leafLists[0]!.slice(0, prefixLen).join(" ") : "";
    const leadingSpace =
      prefix.length > 0 && leafLists.some((list) => list.length === prefixLen);

    const renderTree = (node: Tree): string => {
      if (node.kind === "leaf") {
        const rest = node.classes.slice(prefixLen).join(" ");
        return JSON.stringify(leadingSpace && rest ? ` ${rest}` : rest);
      }
      return `((${text(node.test)}) ? ${renderTree(node.yes)} : ${renderTree(node.no)})`;
    };

    const lookup =
      tree.kind === "leaf"
        ? JSON.stringify(tree.classes.join(" "))
        : prefix
          ? `(${JSON.stringify(leadingSpace ? prefix : `${prefix} `)} + ${renderTree(tree)})`
          : renderTree(tree);

    const args = [lookup, ...unseen].join(", ");
    out.overwrite(
      at.start,
      at.end,
      !opaque.length
        ? lookup
        : cn === undefined
          ? `[${args}]`
          : `${cn}(${args})`,
    );
  };

  const cnCallee = (node: ESTree.Expression) =>
    node.type === "CallExpression" &&
    node.callee.type === "Identifier" &&
    cnNames.has(node.callee.name)
      ? node.callee.name
      : undefined;

  new Visitor({
    ImportDeclaration(node) {
      if (node.source.value !== "@site/cn") return;
      for (const specifier of node.specifiers)
        if (
          specifier.type === "ImportSpecifier" &&
          (specifier.imported.type === "Literal"
            ? specifier.imported.value
            : specifier.imported.name) === "cn"
        )
          cnNames.add(specifier.local.name);
    },
    "CallExpression:exit"(node) {
      const cn = cnCallee(node);
      if (cn)
        emit(
          node,
          node.arguments.flatMap((argument) => slotsOf(argument, [])),
          cn,
        );
    },
    "JSXAttribute:exit"({ name, value }) {
      if (name.type !== "JSXIdentifier" || name.name !== "class" || !value)
        return;
      if (value.type === "Literal") {
        const classes = split(value.value);
        const resolved = resolve(classes).join(" ");
        if (resolved !== [...new Set(classes)].join(" ")) {
          warnings.push(
            `${where(name)}: "${value.value}" has conflicting classes; resolved to "${resolved}"`,
          );
          out.overwrite(value.start, value.end, JSON.stringify(resolved));
        }
      } else if (
        value.type === "JSXExpressionContainer" &&
        value.expression.type !== "JSXEmptyExpression" &&
        !cnCallee(value.expression)
      ) {
        const slots = evaluate(value.expression, []);
        if (slots) emit(value.expression, slots);
      }
    },
  }).visit(program);

  const changed = out.hasChanged();
  return {
    code: changed ? out.toString() : null,
    map: changed ? out.generateMap({ hires: true, source: path }) : null,
    warnings,
  };
}
