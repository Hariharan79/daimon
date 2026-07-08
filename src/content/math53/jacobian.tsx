import { makePlaceholderLesson } from "../makeLesson";

export const jacobian = makePlaceholderLesson({
  slug: "jacobian",
  title: "Why the stretch factor",
  tagline: "The determinant is the area scale of one tiny square after the map bends it.",
  order: 6,
  marquee: true,
  why: "a tiny uv-square maps to a parallelogram spanned by the two partial motion vectors, and the Jacobian is the area of that image",
});

export default jacobian;
