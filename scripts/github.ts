// One way for the sync scripts to ask GitHub's GraphQL API: with a token from the environment
// when there is one (CI), else through the signed-in GitHub CLI (local runs).
import { $ } from "bun";

export const GITHUB_USER = "Rajaniraiyn";

// GH_PROFILE_TOKEN first: a personal token, so the calendar counts private contributions as the
// profile page does. The Actions token (GITHUB_TOKEN / GH_TOKEN) only sees public ones.
const token = () =>
  process.env.GH_PROFILE_TOKEN ??
  process.env.GITHUB_TOKEN ??
  process.env.GH_TOKEN;

type Response<T> = { data?: T; errors?: { message: string }[] };

export async function graphql<T>(
  query: string,
  variables: Record<string, string | number | null> = {},
): Promise<T> {
  let payload: Response<T>;
  const key = token();
  if (key) {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "User-Agent": "rajaniraiyn.dev-sync",
      },
      body: JSON.stringify({ query, variables }),
    });
    if (!response.ok)
      throw new Error(`GitHub GraphQL failed: ${response.status}`);
    payload = (await response.json()) as Response<T>;
  } else {
    const fields = Object.entries(variables).flatMap(([name, value]) =>
      value === null
        ? []
        : [typeof value === "number" ? "-F" : "-f", `${name}=${value}`],
    );
    payload =
      (await $`gh api graphql -f query=${query} ${fields}`.json()) as Response<T>;
  }
  if (payload.errors?.length || !payload.data)
    throw new Error(
      `GitHub GraphQL error: ${JSON.stringify(payload.errors ?? "no data")}`,
    );
  return payload.data;
}

type Page<Node> = {
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
  nodes: Node[];
};

/** Every node of a paginated connection; `pick` finds the connection in each response. */
export async function paginate<T, Node>(
  query: string,
  variables: Record<string, string | number>,
  pick: (data: T) => Page<Node>,
): Promise<Node[]> {
  const nodes: Node[] = [];
  let cursor: string | null = null;
  do {
    const page: Page<Node> = pick(
      await graphql<T>(query, { ...variables, cursor }),
    );
    nodes.push(...page.nodes);
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);
  return nodes;
}
