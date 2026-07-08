import { makePlaceholderLesson } from "../makeLesson";

export const characteristicEquation = makePlaceholderLesson({
  slug: "characteristic-equation",
  title: "Why e^rt",
  tagline: "Exponentials turn constant-coefficient differential equations into algebra.",
  order: 4,
  marquee: true,
  why: "e to the rt is the function whose derivatives stay proportional to itself, so the differential equation becomes a polynomial in r",
});

export default characteristicEquation;
