import { makePlaceholderLesson } from "../makeLesson";

export const slopeFields = makePlaceholderLesson({
  slug: "slope-fields",
  title: "The local rule",
  tagline: "A differential equation is a field of local instructions that a global curve obeys.",
  order: 1,
  why: "a differential equation gives a local slope rule, and solving means finding the global curve that stays consistent with every local arrow",
});

export default slopeFields;
