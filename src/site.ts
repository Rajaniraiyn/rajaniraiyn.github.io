import { description, homepage } from "../package.json";
import image from "./assets/portrait-512.jpg?no-inline";
import {
  alternateNames,
  author,
  email,
  handle,
  jobTitle,
  profiles,
  title,
} from "./meta";

const url = new URL(homepage);
const imageUrl = new URL(image, url).href;

export const site = {
  url,
  name: url.host,
  title,
  author,
  handle,
  email,
  description,
  profiles,
  // Crawlers don't read AVIF, so link previews get the JPEG.
  image: imageUrl,
  imageAlt: `Portrait of ${author}`,
};

export const person = {
  "@type": "Person",
  "@id": `${url.href}#person`,
  name: author,
  alternateName: alternateNames,
  url: url.href,
  image: imageUrl,
  jobTitle,
  worksFor: {
    "@type": "Organization",
    name: "Abacus.AI",
    url: "https://abacus.ai",
  },
  email: `mailto:${email}`,
  sameAs: profiles.map((profile) => profile.url),
};

/** A JSON-LD script body, `<` escaped so the JSON can't close the element. */
export const jsonLd = (data: object) =>
  JSON.stringify({ "@context": "https://schema.org", ...data }).replaceAll(
    "<",
    "\\u003c",
  );
