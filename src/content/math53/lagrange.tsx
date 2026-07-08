import { LagrangeExplorer } from "@/components/scenes/math53/lagrange/LagrangeExplorer";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const lagrange: Lesson = {
  slug: "lagrange",
  title: "The kissing curves",
  tagline: "A constrained optimum happens when the best level curve can no longer cross the constraint.",
  order: 5,
  marquee: true,
  scenes: { explorer: LagrangeExplorer },
  sections: [
    {
      id: "hook",
      title: "The best point you are allowed to touch",
      sceneId: "explorer",
      body: (
        <p>
          Suppose you want the largest value of <Katex tex="f(x,y)" />, but you are only allowed to move on a curve.
          The ordinary gradient says where to climb in the plane; the constraint asks what climbing means when the
          floor has become a track.
        </p>
      ),
    },
    {
      id: "play",
      title: "Drag along the constraint",
      sceneId: "explorer",
      body: (
        <p>
          Drag the yellow point. The blue curve is <Katex tex="g(x,y)=c" />, and the bright contour is the level curve of
          {" "}<Katex tex="f" /> through your point. Most of the time that contour crosses the constraint, but at the best
          and worst points it only kisses it.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why crossing means not finished",
      sceneId: "explorer",
      body: (
        <>
          <WhyCallout>
            <p>
              If the level curve of <Katex tex="f" /> crosses the constraint, then sliding a little one way along
              {" "}<Katex tex="g=c" /> reaches a nearby contour with a larger or smaller value. At an optimum, there is no
              such legal slide. The two curves must be tangent.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>If two curves are tangent, what must be true about their perpendicular directions?</p>}
            answer={
              <p>
                Their perpendicular directions line up. Since <Katex tex="\nabla f" /> is perpendicular to level curves
                of <Katex tex="f" /> and <Katex tex="\nabla g" /> is perpendicular to <Katex tex="g=c" />, the gradients
                are parallel.
              </p>
            }
          />
        </>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "explorer",
      body: (
        <>
          <WriteOnEquation tex="\nabla f(a,b)=\lambda \nabla g(a,b)" />
          <WriteOnEquation tex="g(a,b)=c" />
          <RigorBlock>
            <p>
              The tangent direction <Katex tex="\mathbf t" /> to the constraint satisfies
              {" "}<Katex tex="\nabla g\cdot\mathbf t=0" />. At a constrained optimum, the derivative of
              {" "}<Katex tex="f" /> in that same allowed direction must also vanish, so
              {" "}<Katex tex="\nabla f\cdot\mathbf t=0" />. In the plane, two nonzero vectors perpendicular to the same
              tangent line must be parallel, so <Katex tex="\nabla f=\lambda\nabla g" />.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "sanity",
      title: "A one-dimensional shadow",
      sceneId: "explorer",
      body: (
        <p>
          The strip chart underneath is <Katex tex="f" /> sampled along the constraint. Its peaks and valleys happen at
          exactly the tangency flashes. Lagrange multipliers are not escaping one-variable calculus; they are finding
          where the hidden one-variable graph has slope <Katex tex="0" />.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "explorer",
      body: (
        <p>
          Constrained optima are kissing moments: the level curve of <Katex tex="f" /> becomes tangent to the constraint
          {" "}<Katex tex="g=c" />, which is the geometric content of <Katex tex="\nabla f=\lambda\nabla g" />. Next, tiny
          constrained pieces become tiny area pieces.
        </p>
      ),
    },
  ],
};

export default lagrange;
