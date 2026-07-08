import { makePlaceholderLesson } from "../makeLesson";

export const gradient = makePlaceholderLesson({
  slug: "gradient",
  title: "Why steepest ascent",
  tagline: "The gradient points uphill because every directional derivative is its shadow.",
  order: 4,
  marquee: true,
  why: "D_u f equals the length of the gradient times cos theta, so the best direction is the one pointing exactly with the gradient",
});

export default gradient;
