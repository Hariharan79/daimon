import { makePlaceholderLesson } from "../makeLesson";

export const integratingFactor = makePlaceholderLesson({
  slug: "integrating-factor",
  title: "Reverse-engineering the product rule",
  tagline: "The integrating factor is chosen so the left side collapses into one derivative.",
  order: 2,
  why: "the integrating factor is chosen backward from the product rule so that mu y prime plus mu p y snaps into the single derivative of mu y",
});

export default integratingFactor;
