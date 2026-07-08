import { ProbeLab } from "@/components/scenes/math53/curl-divergence/ProbeLab";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const curlDivergence: Lesson = {
  slug: "curl-divergence",
  title: "Spin and stretch",
  tagline: "Curl asks whether a tiny wheel spins; divergence asks whether a tiny balloon breathes.",
  order: 8,
  scenes: { probes: ProbeLab },
  sections: [
    {
      id: "hook",
      title: "Two tiny instruments",
      sceneId: "probes",
      body: (
        <p>
          A vector field can push particles around without obviously revealing what is happening locally. Give yourself
          two instruments: a pinwheel for microscopic spin and a balloon for microscopic expansion.
        </p>
      ),
    },
    {
      id: "play",
      title: "Park the probes",
      sceneId: "probes",
      body: (
        <p>
          Drag the pinwheel and the balloon independently. Try to park the pinwheel where it stops spinning, then move
          the balloon to a source-like place. The mono readouts are computed numerically from the arrows near each
          probe.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why these formulas look asymmetric",
      sceneId: "probes",
      body: (
        <>
          <WhyCallout>
            <p>
              Curl compares the top-bottom horizontal push with the right-left vertical push, the two shears that would
              twist a tiny wheel. Divergence compares right-minus-left outflow plus top-minus-bottom outflow, the net
              breathing of a tiny box.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>Can a field have zero divergence and still move things in circles?</p>}
            answer={
              <p>
                Yes. A vortex can rotate without creating or destroying area locally, so <Katex tex="\operatorname{div}\mathbf F" />{" "}
                can be <Katex tex="0" /> while <Katex tex="\operatorname{curl}\mathbf F" /> is not.
              </p>
            }
          />
        </>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "probes",
      body: (
        <>
          <WriteOnEquation tex="\operatorname{curl}\mathbf F=\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}" />
          <WriteOnEquation tex="\operatorname{div}\mathbf F=\frac{\partial P}{\partial x}+\frac{\partial Q}{\partial y}" />
          <RigorBlock>
            <p>
              For <Katex tex="\mathbf F=\langle P,Q\rangle" />, the term <Katex tex="\partial Q/\partial x" /> measures
              how vertical push changes as you move right, while <Katex tex="\partial P/\partial y" /> measures how
              horizontal push changes as you move up. Their difference produces spin. Their same-direction outflow
              terms add to divergence.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "probes",
      body: (
        <p>
          Curl is local rotation; divergence is local expansion. Green, Stokes, and Divergence will now say that adding
          those tiny local measurements over an interior leaves a boundary measurement behind.
        </p>
      ),
    },
  ],
};

export default curlDivergence;
