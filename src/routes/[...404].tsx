import { ButtonLink } from "@/components/atoms/button";
import { paths } from "@/router";

export const route = { info: { title: "Not found", noindex: true } };

export default function NotFound() {
  return (
    <main class="grid min-h-[50dvh] place-content-center justify-items-center gap-4 px-2 text-center">
      <h1 class="font-pixel text-3xl font-bold uppercase">404</h1>
      <p class="text-sm text-muted-foreground">
        This page doesn’t exist, or it moved.
      </p>
      <ButtonLink href={paths()}>Go home</ButtonLink>
    </main>
  );
}
