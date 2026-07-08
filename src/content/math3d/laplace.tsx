import { makePlaceholderLesson } from "../makeLesson";

export const laplace = makePlaceholderLesson({
  slug: "laplace",
  title: "The two worlds",
  tagline: "Laplace transforms move calculus into an algebra world where initial conditions come along.",
  order: 8,
  marquee: true,
  why: "Laplace changes representation so derivatives become multiplication by s with initial conditions baked into the algebra",
});

export default laplace;
