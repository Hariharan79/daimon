import { makePlaceholderLesson } from "../makeLesson";

export const lagrange = makePlaceholderLesson({
  slug: "lagrange",
  title: "The kissing curves",
  tagline: "Constrained optima happen where the best level curve just kisses the constraint.",
  order: 5,
  marquee: true,
  why: "an optimum on a constraint is where a level curve becomes tangent to the constraint, which is the same as the two gradients lining up",
});

export default lagrange;
