import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { createResolver } from "@site/cn/resolver";
import { transform as compileSolid } from "@solidjs/compiler";
import { plugin } from "bun";

// Solid's DOM build needs the `browser` export condition (bunfig.toml can't set it).
if (import.meta.resolve("solid-js").includes("/server"))
  throw new Error(
    "Run tests with `bun run test` (bun test --conditions browser).",
  );

GlobalRegistrator.register({ url: "http://localhost/" });
Object.assign(globalThis, { __UI_SDK_STRICT__: true });

const src = `${import.meta.dir}/../src/`;
// Not awaited here: test files load while the preload is still pending, so the
// plugin must be registered synchronously.
const classes = createResolver(`${src}styles.css`);

plugin({
  name: "solid",
  setup(build) {
    // Sätteri's WebAssembly build loads under `browser`; use the native one, as Vite does.
    build.onLoad({ filter: /\/satteri\/dist\/binding\.browser\.js$/ }, () => ({
      contents: 'export * from "./binding.js";',
      loader: "js",
    }));
    build.onLoad({ filter: /\/src\/.*\.[jt]sx$/ }, async ({ path }) => {
      const source = await Bun.file(path).text();
      const resolved = (await classes).transform(source, path).code ?? source;
      return {
        contents: compileSolid(resolved, { filename: path, generate: "dom" })
          .code,
        loader: "ts",
      };
    });
  },
});
