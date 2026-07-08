import { Katex } from "@/components/ui/Katex";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { PlaceholderScene } from "./PlaceholderScene";
import type { Lesson, SceneProps } from "./types";

interface PlaceholderLessonInput {
  slug: string;
  title: string;
  tagline: string;
  order: number;
  why: string;
  marquee?: boolean;
}

export function makePlaceholderLesson({ slug, title, tagline, order, why, marquee }: PlaceholderLessonInput): Lesson {
  function Scene({ active }: SceneProps) {
    return <PlaceholderScene active={active} title={title} />;
  }

  return {
    slug,
    title,
    tagline,
    order,
    marquee,
    scenes: { placeholder: Scene },
    sections: [
      {
        id: "intro",
        title: "Start with the motion",
        sceneId: "placeholder",
        body: (
          <p>
            Before we chase notation, watch what the objects want to do. In this lesson, the main idea is that {why}.
            The formulas are here to name that motion, not to replace it.
          </p>
        ),
      },
      {
        id: "why",
        title: "Why this shape appears",
        sceneId: "placeholder",
        body: (
          <WhyCallout>
            <p>
              The useful question is not <Katex tex="\text{what rule do I memorize?}" /> It is: what tiny geometric
              fact keeps repeating until the whole theorem becomes unavoidable? Here, that repeating fact is {why}.
            </p>
          </WhyCallout>
        ),
      },
      {
        id: "playground",
        title: "Make it yours",
        sceneId: "placeholder",
        body: (
          <p>
            Phase C and D will replace this placeholder with a draggable scene. For now, use it as a promise: every
            slider, probe, and moving point will be there to let you test the claim that {why}.
          </p>
        ),
      },
    ],
  };
}
