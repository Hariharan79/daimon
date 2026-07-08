import { makePlaceholderLesson } from "../makeLesson";

export const dotCross = makePlaceholderLesson({
  slug: "dot-cross",
  title: "The geometry of multiplication",
  tagline: "Two vector products become shadows, areas, and orientation you can see.",
  order: 2,
  why: "the dot product measures projection through cos theta, while the cross product measures the area of the parallelogram that two vectors span",
});

export default dotCross;
