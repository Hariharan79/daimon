import { CoefficientFactory } from "@/components/scenes/math3d/series-solutions/CoefficientFactory";
import { TaylorHug } from "@/components/scenes/math3d/series-solutions/TaylorHug";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const seriesSolutions: Lesson = {
  slug: "series-solutions",
  title: "The coefficient factory",
  tagline: "When no exponential guess fits, let the differential equation manufacture the coefficients.",
  order: 9,
  scenes: {
    taylor: TaylorHug,
    factory: CoefficientFactory,
  },
  sections: [
    {
      id: "hook",
      title: "A polynomial that keeps growing",
      sceneId: "taylor",
      body: (
        <p>
          Sometimes a finite closed form is the wrong thing to demand. A series solution says: build a polynomial,
          keep adding terms, and let the infinite version be the answer.
        </p>
      ),
    },
    {
      id: "taylor",
      title: "Partial sums hug the curve",
      sceneId: "taylor",
      body: (
        <p>
          Increase the number of terms for <Katex tex="\frac{1}{1-x}" />. Near the origin, the partial sums hug the
          true curve. At the radius wall, the promise breaks: the coefficients still exist, but the series no longer
          converges to the function.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why this works for equations",
      sceneId: "factory",
      body: (
        <>
          <WhyCallout>
            <p>
              If the coefficients of the differential equation are not constant, the characteristic equation stops
              being useful. A power series is the most flexible guess left: instead of guessing the shape, you let the
              equation dictate the coefficients one by one.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>Why do <Katex tex="a_0" /> and <Katex tex="a_1" /> remain free for a second-order equation?</p>}
            answer={<p>A second-order equation needs two starting choices, just like position and velocity. The recurrence then determines the rest.</p>}
          />
        </>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "factory",
      body: (
        <>
          <WriteOnEquation tex="y=\sum_{n=0}^{\infty}a_n x^n" />
          <WriteOnEquation tex="y''=\sum_{n=0}^{\infty}(n+2)(n+1)a_{n+2}x^n" />
          <WriteOnEquation tex="y''=xy\quad\Longrightarrow\quad a_{n+2}=\frac{a_{n-1}}{(n+2)(n+1)}" />
          <RigorBlock>
            <p>
              Matching powers of <Katex tex="x" /> forces equal coefficients. For <Katex tex="y''=xy" />, the
              coefficient of <Katex tex="x^0" /> gives <Katex tex="a_2=0" />, and each later coefficient gives the
              recurrence that the factory uses.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "play",
      title: "Run the factory",
      sceneId: "factory",
      body: (
        <p>
          Choose <Katex tex="a_0" /> and <Katex tex="a_1" />, then add more coefficients. Each chip is forced by an
          earlier chip, and the partial-sum curve moves toward the dashed numerical solution.
        </p>
      ),
    },
    {
      id: "sanity",
      title: "A sanity check",
      sceneId: "factory",
      body: (
        <p>
          Set <Katex tex="a_0=1" /> and <Katex tex="a_1=0" />. The first derivative starts flat, so the curve begins
          gently. Change <Katex tex="a_1" /> and the same recurrence builds a different member of the two-parameter
          solution family.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "factory",
      body: (
        <p>
          Series methods turn solving into coefficient generation. When a tidy exponential guess fails, the
          differential equation can still act as a factory that builds the answer term by term.
        </p>
      ),
    },
  ],
};

export default seriesSolutions;
