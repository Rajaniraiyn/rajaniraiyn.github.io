import { resolve } from "node:path";
import type { Plugin } from "vite";
import { createResolver } from "./resolver.ts";

// Put it after any plugin that compiles to JSX, like MDX.
export function cn({ stylesheet }: { stylesheet: string }) {
  let root: string;
  // Loaded on the first transform, so startup (and `vite preview`) doesn't wait on Tailwind.
  let resolver: ReturnType<typeof createResolver> | undefined;
  return {
    name: "cn",
    enforce: "pre",
    configResolved(config) {
      root = config.root;
    },
    transform: {
      filter: {
        id: { include: /\.(?:[jt]sx|mdx)(?:\?|$)/, exclude: /node_modules/ },
      },
      async handler(code, id) {
        resolver ??= createResolver(resolve(root, stylesheet));
        const result = (await resolver).transform(code, id);
        for (const warning of result.warnings) this.warn(warning);
        return result.code ? { code: result.code, map: result.map } : null;
      },
    },
  } satisfies Plugin;
}
