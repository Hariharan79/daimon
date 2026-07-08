import { ConvolutionBuilder } from "@/components/scenes/math3d/laplace/ConvolutionBuilder";
import { DeltaLimit } from "@/components/scenes/math3d/laplace/DeltaLimit";
import { PipelineSolver } from "@/components/scenes/math3d/laplace/PipelineSolver";
import { TwoWorlds } from "@/components/scenes/math3d/laplace/TwoWorlds";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const laplace: Lesson = {
  slug: "laplace",
  title: "The two worlds",
  tagline: "Laplace transforms move calculus into a world where differential equations become algebra.",
  order: 8,
  marquee: true,
  scenes: {
    worlds: TwoWorlds,
    pipeline: PipelineSolver,
    delta: DeltaLimit,
    convolution: ConvolutionBuilder,
  },
  sections: [
    {
      id: "hook",
      title: "Move to the easier world",
      sceneId: "worlds",
      body: (
        <p>
          Logarithms turn multiplication into addition. Laplace transforms play the same kind of trick for
          differential equations: move the problem into a representation where derivatives act like algebra.
        </p>
      ),
    },
    {
      id: "dictionary",
      title: "Build the transform dictionary",
      sceneId: "worlds",
      body: (
        <p>
          Press the presets. Each time-domain function gets paired with an <Katex tex="s" />-domain expression. The
          table is not a list dropped from the sky; it is a dictionary between two ways of saying the same motion.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why initial values get absorbed",
      sceneId: "pipeline",
      body: (
        <>
          <WhyCallout>
            <p>
              The transform of a derivative is multiplication by <Katex tex="s" /> plus boundary information from
              {" "}<Katex tex="t=0" />. That is why a Laplace solve handles the entire initial-value problem in one pass.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>Why is this better for a kicked or switched system?</p>}
            answer={<p>The kick or switch becomes a clean factor like <Katex tex="e^{-as}" /> in the transformed world, instead of forcing you to solve and match several time intervals by hand.</p>}
          />
        </>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "pipeline",
      body: (
        <>
          <WriteOnEquation tex="\mathcal{L}\{f(t)\}=F(s)=\int_0^\infty e^{-st}f(t)\,dt" />
          <WriteOnEquation tex="\mathcal{L}\{f'\}=sF(s)-f(0)" />
          <WriteOnEquation tex="\mathcal{L}\{f''\}=s^2F(s)-sf(0)-f'(0)" />
          <RigorBlock>
            <p>
              Integration by parts moves the derivative from <Katex tex="f" /> onto the exponential weight
              {" "}<Katex tex="e^{-st}" />. The boundary term at <Katex tex="0" /> is exactly the initial value, which is
              why the transformed equation remembers the starting data.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "delta",
      title: "All the force in no time",
      sceneId: "delta",
      body: (
        <p>
          Shrink the pulse while keeping its area equal to <Katex tex="1" />. The rectangle becomes a model for
          {" "}<Katex tex="\delta(t-a)" />, and the spring response converges to a clean impulse response.
        </p>
      ),
    },
    {
      id: "convolution",
      title: "Many kicks become any force",
      sceneId: "convolution",
      body: (
        <p>
          Increase the number of impulse kicks. Each kick contributes a shifted copy of the impulse response, scaled
          by the force at that moment. The sum approaches convolution: superposition spread across time.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "worlds",
      body: (
        <p>
          Laplace is a change of representation. Derivatives, shifts, impulses, and convolution become simpler
          algebra in the <Katex tex="s" />-world, then the inverse transform brings the time story back.
        </p>
      ),
    },
  ],
};

export default laplace;
