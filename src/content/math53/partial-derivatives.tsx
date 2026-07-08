import { makePlaceholderLesson } from "../makeLesson";

export const partialDerivatives = makePlaceholderLesson({
  slug: "partial-derivatives",
  title: "Slicing surfaces",
  tagline: "A partial derivative is the slope you see after freezing every other direction.",
  order: 3,
  why: "a partial derivative is the slope of a one-dimensional slice, and differentiability means the surface looks flat when you zoom in",
});

export default partialDerivatives;
