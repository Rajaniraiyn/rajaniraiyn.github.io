import { description, homepage } from "../package.json";
import image from "./assets/portrait-512.jpg?no-inline";
import { author, email, location, profiles } from "./meta";

const url = new URL(homepage);

export const site = {
  url,
  name: url.host,
  author,
  email,
  location,
  description,
  profiles,
  // Crawlers don't read AVIF, so link previews get the JPEG.
  image: new URL(image, url).href,
  imageAlt: `Portrait of ${author}`,
};
