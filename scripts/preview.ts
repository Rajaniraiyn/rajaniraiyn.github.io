// Serves the build as GitHub Pages does, so audits measure what ships: `vite preview` re-renders
// pages through the server build instead. `/x` redirects to `/x/` (x/index.html), unknown paths
// get 404.html with a 404, and text is gzipped.
import { resolve } from "node:path";
import type { BunFile } from "bun";
import { homepage } from "../package.json";

const root = resolve(`${import.meta.dir}/../dist/client`);
const base = new URL(homepage).pathname;
const compressible = /^(text\/|application\/(javascript|json|xml)|image\/svg)/;

function respond(request: Request, file: BunFile, status = 200) {
  if (
    !compressible.test(file.type) ||
    !request.headers.get("accept-encoding")?.includes("gzip")
  )
    return new Response(file, { status });
  return new Response(
    file.stream().pipeThrough(new CompressionStream("gzip")),
    {
      status,
      headers: { "content-type": file.type, "content-encoding": "gzip" },
    },
  );
}

const server = Bun.serve({
  port: Number(process.env.PORT ?? 4173),
  async fetch(request) {
    const url = new URL(request.url);
    let path: string;
    try {
      path = decodeURIComponent(url.pathname);
    } catch {
      return respond(request, Bun.file(`${root}/404.html`), 404);
    }
    if (path.startsWith(base)) {
      const name = path.slice(base.length - 1);
      const target = resolve(root, `.${name}`);
      if (target === root || target.startsWith(`${root}/`)) {
        // Pages redirects a directory to its trailing-slash URL, preserving query parameters.
        if (
          !name.endsWith("/") &&
          (await Bun.file(`${target}/index.html`).exists())
        )
          return Response.redirect(`${url.pathname}/${url.search}`, 301);
        const file = Bun.file(
          name.endsWith("/") ? `${target}/index.html` : target,
        );
        if (await file.exists()) return respond(request, file);
      }
    }
    return respond(request, Bun.file(`${root}/404.html`), 404);
  },
});

console.log(`Serving dist/client at ${new URL(base, server.url)}`);
