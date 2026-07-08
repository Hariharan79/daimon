import { ChordLimit } from "@/components/scenes/math53/parametric-curves/ChordLimit";
import { ParametricTracer } from "@/components/scenes/math53/parametric-curves/ParametricTracer";
import { PolarWedge } from "@/components/scenes/math53/parametric-curves/PolarWedge";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const parametricCurves: Lesson = {
  slug: "parametric-curves",
  title: "Curves that move",
  tagline: "Parametrization separates the path you draw from the clock that walks along it.",
  order: 1,
  scenes: { tracer: ParametricTracer, wedge: PolarWedge, chord: ChordLimit },
  sections: [
    {
      id: "hook",
      title: "A curve can have a clock",
      sceneId: "tracer",
      body: (
        <p>
          A circle is not just a shape. It can be a point walking at steady speed, speeding up, reversing, or looping
          through itself. A single equation like <Katex tex="y=f(x)" /> cannot tell that story, because it insists that
          one <Katex tex="x" /> gives one <Katex tex="y" />.
        </p>
      ),
    },
    {
      id: "play",
      title: "Drag the clock",
      sceneId: "tracer",
      body: (
        <p>
          Move the <Katex tex="t" /> slider and switch presets. Watch the blue trail name where the point has already
          been, while the yellow velocity arrow names where it is about to go. The curve is the footprint. The parameter
          is the choreography.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why split one curve into two functions?",
      sceneId: "tracer",
      body: (
        <>
          <WhyCallout>
            <p>
              Writing <Katex tex="x=x(t)" /> and <Katex tex="y=y(t)" /> lets the horizontal and vertical motions vary
              independently. That decouples the shape from the traversal, which is exactly what looping, retracing, and
              variable-speed curves require.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={
              <p>
                If a curve crosses the same vertical line twice, what breaks in the idea <Katex tex="y=f(x)" />?
              </p>
            }
            answer={
              <p>
                The same <Katex tex="x" /> would need two different <Katex tex="y" /> values. Parametric curves avoid
                the conflict because the input is <Katex tex="t" />, not <Katex tex="x" />.
              </p>
            }
          />
        </>
      ),
    },
    {
      id: "polar",
      title: "Polar cells are wedges",
      sceneId: "wedge",
      body: (
        <p>
          Polar coordinates trade square grid cells for wedge cells. Drag <Katex tex="r" /> outward: the angle width
          stays the same, but the outer arc gets longer. That one visual fact is why polar area carries an extra
          {" "}<Katex tex="r" />.
        </p>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "wedge",
      body: (
        <>
          <WriteOnEquation tex="\Delta A \approx (dr)(r\,d\theta)" />
          <WriteOnEquation tex="dA = r\,dr\,d\theta" />
          <RigorBlock>
            <p>
              For a small wedge, the radial thickness is <Katex tex="dr" />. The arc length at radius <Katex tex="r" />{" "}
              is <Katex tex="r\,d\theta" /> because arc length equals radius times angle. Multiplying the two tiny side
              lengths gives <Katex tex="\Delta A \approx r\,dr\,d\theta" />, and the approximation becomes exact in the
              limit.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "sanity",
      title: "Curve length from tiny chords",
      sceneId: "chord",
      body: (
        <p>
          Increase the segment count. The jagged polygon is not a trick for a circle only: arc length is the limit of
          summing tiny straight distances, which is why the formula integrates speed, <Katex tex="\int |\mathbf r'(t)|\,dt" />.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "chord",
      body: (
        <p>
          Parametric curves let a shape have a clock. Polar coordinates remind you that a new grid changes how tiny
          areas are measured. Next, those same geometric measurements become vector multiplication.
        </p>
      ),
    },
  ],
};

export default parametricCurves;
