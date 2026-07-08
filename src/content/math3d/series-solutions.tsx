import { makePlaceholderLesson } from "../makeLesson";

export const seriesSolutions = makePlaceholderLesson({
  slug: "series-solutions",
  title: "The coefficient factory",
  tagline: "When exponentials fail, the differential equation can still dictate one coefficient at a time.",
  order: 9,
  why: "a power series is a flexible ansatz whose coefficients are forced by the differential equation through a recurrence",
});

export default seriesSolutions;
