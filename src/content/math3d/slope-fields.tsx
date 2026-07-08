import { EulerSteps } from "@/components/scenes/math3d/slope-fields/EulerSteps";
import { LocalRule } from "@/components/scenes/math3d/slope-fields/LocalRule";
import { SlopeFieldExplorer } from "@/components/scenes/math3d/slope-fields/SlopeFieldExplorer";
import { UniquenessBreaks } from "@/components/scenes/math3d/slope-fields/UniquenessBreaks";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const slopeFields: Lesson = {
  slug: "slope-fields",
  title: "The local rule",
  tagline: "A differential equation is a field of local instructions that a global curve obeys.",
  order: 1,
  scenes: {
    local: LocalRule,
    field: SlopeFieldExplorer,
    euler: EulerSteps,
    uniqueness: UniquenessBreaks,
  },
  sections: [
    {
      id: "hook",
      title: "A rule at one point",
      sceneId: "local",
      body: (
        <p>
          Suppose you do not know the whole curve. You only know what slope it must have wherever it happens to be.
          Drag the point: the differential equation is not a finished formula yet, just a local instruction.
        </p>
      ),
    },
    {
      id: "field",
      title: "Turn one instruction into a field",
      sceneId: "field",
      body: (
        <p>
          A rule like <Katex tex="\frac{dy}{dx}=f(x,y)" /> places a tiny tangent segment at every location. Click
          anywhere to drop an initial condition; the solution is the curve that keeps agreeing with those arrows.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why curves do not cross",
      sceneId: "field",
      body: (
        <>
          <WhyCallout>
            <p>
              If two solution curves crossed at the same point, the same local state would have two different futures.
              When <Katex tex="f" /> is well behaved, the local rule determines one slope there, so the future cannot
              fork.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>At a crossing point, what data would both curves share?</p>}
            answer={<p>They share the same <Katex tex="x" />, the same <Katex tex="y" />, and therefore the same required slope <Katex tex="f(x,y)" />. A real fork would contradict uniqueness.</p>}
          />
        </>
      ),
    },
    {
      id: "euler",
      title: "Following arrows as an algorithm",
      sceneId: "euler",
      body: (
        <p>
          Euler&apos;s method literalizes the picture. Start at the point, follow the current tangent for a short step
          {" "}<Katex tex="h" />, ask for the new slope, and repeat. Shrink <Katex tex="h" /> and the polygon shadows the
          smooth solution more closely.
        </p>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "euler",
      body: (
        <>
          <WriteOnEquation tex="y_{n+1}=y_n+h f(x_n,y_n)" />
          <WriteOnEquation tex="x_{n+1}=x_n+h" />
          <RigorBlock>
            <p>
              The update is the tangent-line approximation at <Katex tex="(x_n,y_n)" />. Over one short interval,
              {" "}<Katex tex="y(x_n+h)\approx y_n+h y'(x_n)" />, and the differential equation replaces
              {" "}<Katex tex="y'(x_n)" /> with <Katex tex="f(x_n,y_n)" />.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "breaks",
      title: "When determinism breaks",
      sceneId: "uniqueness",
      body: (
        <p>
          Toggle to <Katex tex="y'=\sqrt{y}" />. Several curves leave <Katex tex="(0,0)" /> after different waiting
          times, while <Katex tex="y\equiv 0" /> also works. The field is continuous, but the uniqueness hypothesis
          fails right where the fan opens.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "field",
      body: (
        <p>
          A first-order differential equation is a local slope rule. Solving means finding the global curve that obeys
          the rule everywhere; numerical methods just follow those instructions in tiny steps.
        </p>
      ),
    },
  ],
};

export default slopeFields;
