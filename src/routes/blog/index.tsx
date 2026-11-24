import { PostList } from "@/components/molecules/post-list";
import { Router, paths } from "@/router";

export const route = { info: { title: "Blog" } };

// The router's tree already drops `(post)`: its children are the posts, paths relative to /blog.
const group = Router.routes.find(
  (entry) => entry.path === "/blog/" && entry.children,
);
const posts = (group?.children ?? [])
  .map((post) => ({ href: `${paths.blog}${post.path}`, ...post.info }))
  .sort((a, b) => b.date.localeCompare(a.date));

export default function Blog() {
  return (
    <main>
      <h1>Blog</h1>
      <PostList posts={posts} />
    </main>
  );
}
