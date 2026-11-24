import { ButtonLink } from "@/components/atoms/button";
import { paths } from "@/router";

export const route = { info: { title: "Not found", noindex: true } };

export default function NotFound() {
  return (
    <main>
      <h1>404 — page not found</h1>
      <ButtonLink href={paths()}>Go home</ButtonLink>
    </main>
  );
}
