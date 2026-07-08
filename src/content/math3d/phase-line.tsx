import { PhaseLinePortrait } from "@/components/scenes/math3d/phase-line/PhaseLinePortrait";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const phaseLine: Lesson = {
  slug: "phase-line",
  title: "The phase line",
  tagline: "Autonomous equations reveal their long-term story before you solve them.",
  order: 3,
  scenes: { portrait: PhaseLinePortrait },
  sections: [
    {
      id: "hook",
      title: "Solve less, see more",
      sceneId: "portrait",
      body: (
        <p>
          Sometimes the most useful answer is not a formula for the population. It is the long-term story: which
          starting values rise, which fall, and which levels trap the motion.
        </p>
      ),
    },
    {
      id: "autonomous",
      title: "When time disappears",
      sceneId: "portrait",
      body: (
        <p>
          In an autonomous equation <Katex tex="y'=f(y)" />, the slope depends only on height. That means every point
          at the same <Katex tex="y" />-level receives the same instruction, no matter when the solution gets there.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why a line can tell the story",
      sceneId: "portrait",
      body: (
        <>
          <WhyCallout>
            <p>
              The sign of <Katex tex="f(y)" /> tells the direction of motion. Zeros of <Katex tex="f" /> are
              equilibria. So a one-dimensional sign chart already predicts the qualitative future without solving the
              differential equation.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>Why is the upper logistic equilibrium stable when <Katex tex="k>0" />?</p>}
            answer={<p>Below it, <Katex tex="f(y)>0" /> pushes upward. Above it, <Katex tex="f(y)<0" /> pushes downward. Both arrows point back.</p>}
          />
        </>
      ),
    },
    {
      id: "dual",
      title: "Two pictures, one fact",
      sceneId: "portrait",
      body: (
        <p>
          The left graph shows <Katex tex="f(y)" /> crossing zero. The center phase line keeps only the sign. The
          right panel then shows the same arrows unfolding as many simultaneous solution curves.
        </p>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "portrait",
      body: (
        <>
          <WriteOnEquation tex="y'=k y\left(1-\frac{y}{M}\right)" />
          <WriteOnEquation tex="f(y)=0 \quad\Longrightarrow\quad y=0,\;M" />
          <RigorBlock>
            <p>
              For <Katex tex="0<y<M" />, both factors <Katex tex="y" /> and <Katex tex="1-y/M" /> are positive, so
              {" "}<Katex tex="y'>0" />. For <Katex tex="y>M" />, the second factor is negative, so <Katex tex="y'<0" />.
              That sign change makes <Katex tex="M" /> stable.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "portrait",
      body: (
        <p>
          For <Katex tex="y'=f(y)" />, the graph of <Katex tex="f" /> is already a phase portrait in disguise: zeros
          give equilibria, signs give arrows, and arrows give long-term behavior.
        </p>
      ),
    },
  ],
};

export default phaseLine;
