import MagicString from "magic-string";
import { mdxToJs } from "satteri";
import { parseSync, Visitor, type ESTree, type Plugin } from "vite";
import { MdxError, parseFrontmatter, readFrontmatter } from "./frontmatter.ts";

const isRoutePick = (id: string) => {
  const pick = new URLSearchParams(id.split("?")[1]).getAll("pick");
  return pick.length === 1 && pick[0] === "route";
};

// No source map: Sätteri doesn't emit one.
export function mdx() {
  const routeInfo = new Map<string, string>();
  return {
    name: "mdx",
    enforce: "pre",
    transform: {
      filter: { id: /\.mdx(?:\?|$)/ },
      handler(source, id) {
        const key = `${this.environment.name}:${id.split("?")[0]}`;
        try {
          if (!isRoutePick(id)) return compile(source);
          routeInfo.delete(key);
          const info = JSON.stringify(readFrontmatter(source));
          routeInfo.set(key, info);
          return `export const route = { info: ${info} };`;
        } catch (error) {
          const { message, line, column } = MdxError.from(error);
          this.error(message, { line, column: column - 1 });
        }
      },
    },
    async hotUpdate({ type, file, modules, read }) {
      if (!file.endsWith(".mdx")) return;
      const own = modules.filter((mod) => mod.file === file);
      // filesystem-routing reloads the manifest on add/remove; updating own modules
      // first would import the stale one (404 on a removed post).
      if (type !== "update") return modules.filter((mod) => !own.includes(mod));
      const before = routeInfo.get(`${this.environment.name}:${file}`);
      let after: string | undefined;
      try {
        after = JSON.stringify(readFrontmatter(await read()));
      } catch {} // the transform reports it
      if (before === after)
        return modules.filter(
          (mod) => !(own.includes(mod) && mod.id && isRoutePick(mod.id)),
        );
    },
  } satisfies Plugin;
}

export function compile(source: string) {
  let result;
  try {
    result = mdxToJs(source, {
      jsx: true,
      jsxImportSource: "@solidjs/web",
      elementAttributeNameCase: "html",
      stylePropertyNameCase: "css",
    });
  } catch (error) {
    throw MdxError.from(error);
  }
  return [
    `export const frontmatter = ${JSON.stringify(parseFrontmatter(result.frontmatter))};`,
    "export const route = { info: frontmatter };",
    staticElements(result.code),
  ].join("\n");
}

// Table parts can't hold text: browsers move it out, and Solid's compiler
// rejects the template.
const TABLE_PARTS = new Set(["table", "thead", "tbody", "tfoot", "tr"]);

// Plain tags compile to static templates, so Markdown elements can't be overridden via props.components.
export function staticElements(code: string) {
  const { program, errors } = parseSync("mdx.jsx", code, { lang: "jsx" });
  if (errors.length) throw new Error(errors[0]!.message);
  const out = new MagicString(code);
  let declaration: ESTree.VariableDeclaration | undefined;
  let reads = 0;
  new Visitor({
    JSXElement({ openingElement, closingElement, children }) {
      const { name } = openingElement;
      if (
        name.type !== "JSXMemberExpression" ||
        name.object.type !== "JSXIdentifier" ||
        name.object.name !== "_components"
      )
        return;
      const tag = name.property.name;
      if (!/^[a-z]/.test(tag)) return void reads++;
      out.overwrite(name.start, name.end, tag);
      if (closingElement)
        out.overwrite(closingElement.name.start, closingElement.name.end, tag);
      if (TABLE_PARTS.has(tag))
        for (const child of children)
          if (
            child.type === "JSXExpressionContainer" &&
            child.expression.type === "Literal" &&
            typeof child.expression.value === "string" &&
            !child.expression.value.trim()
          )
            out.remove(child.start, child.end);
    },
    VariableDeclaration(node) {
      const [declarator] = node.declarations;
      if (
        node.declarations.length === 1 &&
        declarator?.id.type === "Identifier" &&
        declarator.id.name === "_components"
      )
        declaration = node;
    },
    Identifier(node) {
      if (node.name === "_components") reads++;
    },
  }).visit(program);
  if (declaration && reads === 1)
    out.remove(declaration.start, declaration.end);
  return out.toString();
}
