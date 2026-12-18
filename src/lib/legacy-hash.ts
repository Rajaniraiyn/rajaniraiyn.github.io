/**
 * v3 used hash routes (`/#/work/@abacus`, `/#/wall-of-papers?i=2`). Maps one to its path route,
 * or returns undefined for any other hash.
 */
export function legacyHashPath(hash: string, base = "/") {
  const match = /^#\/(.*)$/.exec(hash);
  if (!match) return undefined;
  const url = new URL(match[1]!, "https://x/");
  const path = url.pathname
    .replace(/^\/work\/@/, "/work/")
    .replace(/\/?$/, "/");
  return `${base.replace(/\/$/, "")}${path === "//" ? "/" : path}${url.search}`;
}
