import { makePlaceholderLesson } from "../makeLesson";

export const parametricCurves = makePlaceholderLesson({
  slug: "parametric-curves",
  title: "Curves that move",
  tagline: "Parametrization separates the path you draw from the clock that walks along it.",
  order: 1,
  why: "parametrization decouples shape from traversal, and polar area picks up an extra r because the outer edge of a tiny wedge is r dtheta",
});

export default parametricCurves;
