import { CrossArea } from "@/components/scenes/math53/dot-cross/CrossArea";
import { DotProjection } from "@/components/scenes/math53/dot-cross/DotProjection";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const dotCross: Lesson = {
  slug: "dot-cross",
  title: "The geometry of multiplication",
  tagline: "Two vector products become shadows, areas, and orientation you can see.",
  order: 2,
  scenes: { dot: DotProjection, cross: CrossArea },
  sections: [
    {
      id: "hook",
      title: "Multiplication can mean alignment",
      sceneId: "dot",
      body: (
        <p>
          If two arrows point the same way, their product should feel large. If they are perpendicular, it should vanish.
          The dot product is the algebraic name for that shadow.
        </p>
      ),
    },
    {
      id: "play-dot",
      title: "Make the shadow disappear",
      sceneId: "dot",
      body: (
        <p>
          Drag either vector until the projection shadow collapses to zero. The readout crosses through
          {" "}<Katex tex="0" /> exactly when the vectors meet at a right angle.
        </p>
      ),
    },
    {
      id: "why-dot",
      title: "Why the cosine appears",
      sceneId: "dot",
      body: (
        <>
          <WhyCallout>
            <p>
              The dot product measures how much of one vector points along the other. That is projection in disguise, so
              the factor must be <Katex tex="\cos\theta" />.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>What should happen to <Katex tex="\mathbf a\cdot\mathbf b" /> if you rotate one vector past perpendicular?</p>}
            answer={<p>The sign flips, because the projection now points opposite the reference direction.</p>}
          />
        </>
      ),
    },
    {
      id: "play-cross",
      title: "Now multiply into area",
      sceneId: "cross",
      body: (
        <p>
          Drag the two vectors until they nearly line up. The parallelogram flattens, and the magnitude
          {" "}<Katex tex="|\mathbf a\times\mathbf b|" /> falls toward <Katex tex="0" /> with it.
        </p>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "cross",
      body: (
        <>
          <WriteOnEquation tex="\mathbf a\cdot\mathbf b = |\mathbf a|\,|\mathbf b|\cos\theta" />
          <WriteOnEquation tex="|\mathbf a\times\mathbf b| = |\mathbf a|\,|\mathbf b|\sin\theta" />
          <RigorBlock>
            <p>
              Drop the height of the parallelogram from the tip of <Katex tex="\mathbf b" />. That height is
              {" "}<Katex tex="|\mathbf b|\sin\theta" />, so base times height gives
              {" "}<Katex tex="|\mathbf a|\,|\mathbf b|\sin\theta" />. The direction records which side of the plane the
              oriented area points toward.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "cross",
      body: (
        <p>
          Dot product is projection. Cross product is oriented area. Later, line integrals and Jacobians reuse exactly
          these two pictures.
        </p>
      ),
    },
  ],
};

export default dotCross;
