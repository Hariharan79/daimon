import { makePlaceholderLesson } from "../makeLesson";

export const eigenPortraits = makePlaceholderLesson({
  slug: "eigen-portraits",
  title: "Straight lines hidden in the swirl",
  tagline: "Eigenvectors are the directions a matrix can stretch without turning.",
  order: 7,
  marquee: true,
  why: "eigenvectors are the directions a matrix does not rotate, so every straight-line solution and every swirl is controlled by eigenvalue location",
});

export default eigenPortraits;
