import { mdxToMdast, type MdastNode } from "satteri";
import { parseSync } from "vite";
import { MdxError, parseFrontmatter } from "./frontmatter.ts";

type Mapping = [number, number, number, number, 0 | 2];

const embedded = new Set<MdastNode["type"]>([
  "mdxJsxFlowElement",
  "mdxJsxTextElement",
  "mdxFlowExpression",
  "mdxTextExpression",
]);

type Result = {
  text: string;
  extension: ".tsx";
  mappings?: Mapping[];
  diagnostics?: {
    messageText: string;
    start: number;
    length: number;
    code: number;
  }[];
};

const ELEMENT = 'import("@solidjs/web").JSX.Element';
const LAYOUT = `const MDXLayout: (props: { children: ${ELEMENT} }) => ${ELEMENT} =`;

export function transform(content: string): Result {
  let text = "";
  const mappings: Mapping[] = [];
  const verbatim = (start: number, end: number) => {
    mappings.push([text.length, end - start, start, end - start, 0]);
    text += content.slice(start, end);
  };
  const failed = (error: unknown): Result => {
    const { message, line, column } = MdxError.from(error);
    const start = content
      .split("\n", line - 1)
      .reduce((offset, text) => offset + text.length + 1, 0);
    return {
      text: "export default function MDXContent() { return null; }\n",
      extension: ".tsx",
      diagnostics: [
        { messageText: message, start: start + column - 1, length: 0, code: 1 },
      ],
    };
  };

  let nodes: MdastNode[];
  try {
    nodes = mdxToMdast(content, { position: true }).children;
  } catch (error) {
    return failed(error);
  }

  let block: (MdastNode & { type: "yaml" | "toml" }) | undefined;
  for (const esm of nodes) {
    if (esm.type === "yaml" || esm.type === "toml") block = esm;
    if (esm.type !== "mdxjsEsm") continue;
    // MDX makes `export default` the layout. Here it is a value typed as one
    // (MDX code is JavaScript, so its props are typed by context), and the
    // module keeps one default export (MDXContent).
    const start = esm.position!.start.offset!;
    const end = esm.position!.end.offset!;
    const layout = parseSync(
      "esm.tsx",
      content.slice(start, end),
    ).program.body.find(
      (statement) => statement.type === "ExportDefaultDeclaration",
    );
    if (layout) {
      const keyword = start + layout.start;
      verbatim(start, keyword);
      mappings.push([text.length, LAYOUT.length, keyword, 14, 2]);
      text += LAYOUT;
      verbatim(start + layout.declaration.start, end);
    } else verbatim(start, end);
    text += "\n";
  }
  let data: Record<string, unknown>;
  try {
    data = parseFrontmatter(
      block ? { kind: block.type, value: block.value } : null,
    );
  } catch (error) {
    return failed(error);
  }
  const valueStart = block
    ? content.indexOf(block.value, block.position!.start.offset)
    : 0;
  text += "export const frontmatter = {\n";
  for (const [key, value] of Object.entries(data)) {
    const at = new RegExp(`^${RegExp.escape(key)}\\s*[:=]`, "m").exec(
      block!.value,
    )?.index;
    text += "  ";
    if (at !== undefined)
      mappings.push([
        text.length,
        JSON.stringify(key).length,
        valueStart + at,
        key.length,
        2,
      ]);
    text += `${JSON.stringify(key)}: ${JSON.stringify(value)},\n`;
  }
  text += "} as const;\n";
  text += "export const route = { info: frontmatter };\n";
  text +=
    "export default function MDXContent(props: { components?: Record<string, unknown> }) {\n";
  text += "  props;\n  return (\n    <>\n";
  const walk = (node: MdastNode) => {
    if (embedded.has(node.type)) {
      text += "      ";
      verbatim(node.position!.start.offset!, node.position!.end.offset!);
      text += "\n";
    } else if ("children" in node) node.children.forEach(walk);
  };
  nodes.forEach(walk);
  text += "    </>\n  );\n}\n";
  return { text, extension: ".tsx", mappings };
}

const handlers: Record<string, (params: { content: string }) => unknown> = {
  initialize: () => ({ positionEncoding: "utf-16", diagnosticSource: "mdx" }),
  openProject: () => ({}),
  closeProject: () => null,
  transform: ({ content }) => transform(content),
};

// The language server's JSON-RPC framing (Content-Length headers); loaded only as the mapper process.
if (import.meta.main) {
  const { createMessageConnection, StreamMessageReader, StreamMessageWriter } =
    await import("vscode-jsonrpc/node");
  const connection = createMessageConnection(
    new StreamMessageReader(process.stdin),
    new StreamMessageWriter(process.stdout),
  );
  for (const [method, handler] of Object.entries(handlers))
    connection.onRequest(method, handler);
  connection.listen();
}
