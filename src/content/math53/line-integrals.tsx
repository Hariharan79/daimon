import { makePlaceholderLesson } from "../makeLesson";

export const lineIntegrals = makePlaceholderLesson({
  slug: "line-integrals",
  title: "Work along a path",
  tagline: "Line integrals add only the part of a vector field that pushes along your walk.",
  order: 7,
  why: "a line integral is a running dot product, so only the component of the field along the path contributes to the accumulated work",
});

export default lineIntegrals;
