import { For } from "solid-js";
import { Link } from "../atoms/link";

export interface Post {
  readonly href: string;
  readonly title: string;
  readonly date: string;
}

export function PostList(props: { posts: readonly Post[] }) {
  return (
    <ul class="flex list-none flex-col gap-3 p-0">
      <For each={props.posts}>
        {(post) => (
          <li class="flex items-baseline justify-between gap-4">
            <Link href={post.href}>{post.title}</Link>
            <time
              datetime={post.date}
              class="text-sm text-muted-foreground tabular-nums"
            >
              {post.date}
            </time>
          </li>
        )}
      </For>
    </ul>
  );
}
