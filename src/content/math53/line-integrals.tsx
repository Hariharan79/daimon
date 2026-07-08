import { FieldPlayground } from "@/components/scenes/math53/line-integrals/FieldPlayground";
import { PathIndependence } from "@/components/scenes/math53/line-integrals/PathIndependence";
import { WorkAccumulator } from "@/components/scenes/math53/line-integrals/WorkAccumulator";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const lineIntegrals: Lesson = {
  slug: "line-integrals",
  title: "Work along a path",
  tagline: "A vector line integral adds only the push that points along your motion.",
  order: 7,
  scenes: { field: FieldPlayground, work: WorkAccumulator, independence: PathIndependence },
  sections: [
    {
      id: "hook",
      title: "Wind matters only if it helps your walk",
      sceneId: "field",
      body: (
        <p>
          A vector field is a force, wind, or current at every point. Drop leaves into the field first. Before any
          formula, you should see that the arrows are telling particles how to move.
        </p>
      ),
    },
    {
      id: "play",
      title: "Follow the path",
      sceneId: "work",
      body: (
        <p>
          Drag the yellow handle to bend the path. The white dot walks along it. The green vector is the component of
          {" "}<Katex tex="\mathbf F" /> along the path; the grey component is perpendicular and fades because it contributes
          no work.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why the dot product is the meter",
      sceneId: "work",
      body: (
        <>
          <WhyCallout>
            <p>
              Work is accumulated by the part of the force that points in the direction you actually move. Each tiny
              step <Katex tex="d\mathbf r" /> asks for the shadow of <Katex tex="\mathbf F" /> on that step, which is
              exactly <Katex tex="\mathbf F\cdot d\mathbf r" />.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>What should the integral do if the field is everywhere perpendicular to the path?</p>}
            answer={
              <p>
                Every tiny dot product is <Katex tex="0" />, so the accumulated work is <Katex tex="0" /> even if the
                field is large.
              </p>
            }
          />
        </>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "work",
      body: (
        <>
          <WriteOnEquation tex="\int_C \mathbf F\cdot d\mathbf r=\int_a^b \mathbf F(\mathbf r(t))\cdot \mathbf r'(t)\,dt" />
          <WriteOnEquation tex="\int_C f\,ds=\int_a^b f(\mathbf r(t))\,|\mathbf r'(t)|\,dt" />
          <RigorBlock>
            <p>
              The vector version keeps orientation: reversing the path changes <Katex tex="d\mathbf r" /> and can change
              the sign. The scalar version uses arc length <Katex tex="ds=|\mathbf r'(t)|\,dt" />, so it adds density
              along the path without caring which direction you walk.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "independence",
      title: "When only endpoints matter",
      sceneId: "independence",
      body: (
        <p>
          Switch between the gradient field and the vortex field. When <Katex tex="\mathbf F=\nabla\phi" />, all three
          paths from the same start to the same end give the same work. The vortex breaks that promise, and a closed
          loop can come back with nonzero work.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "independence",
      body: (
        <p>
          A line integral is a running dot product. Conservative fields are special because the running total collapses
          to <Katex tex="\phi(\text{end})-\phi(\text{start})" />. Soon, curl and divergence will ask what local rotation
          and expansion say about whole boundaries.
        </p>
      ),
    },
  ],
};

export default lineIntegrals;
