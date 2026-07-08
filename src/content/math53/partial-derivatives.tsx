import { SurfaceSlicer } from "@/components/scenes/math53/partial-derivatives/SurfaceSlicer";
import { ZoomToFlat } from "@/components/scenes/math53/partial-derivatives/ZoomToFlat";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const partialDerivatives: Lesson = {
  slug: "partial-derivatives",
  title: "Slicing surfaces",
  tagline: "A partial derivative is the slope you see after freezing every other direction.",
  order: 3,
  scenes: { slicer: SurfaceSlicer, zoom: ZoomToFlat },
  sections: [
    {
      id: "hook",
      title: "A surface has too many directions",
      sceneId: "slicer",
      body: (
        <p>
          On a curve, slope has one job. On a surface <Katex tex="z=f(x,y)" />, there are infinitely many ways to walk
          away from a point. Partial derivatives begin by asking a smaller question: what if you only walk east-west or
          north-south?
        </p>
      ),
    },
    {
      id: "play",
      title: "Freeze one coordinate",
      sceneId: "slicer",
      body: (
        <p>
          Move the two slice controls. The blue slice keeps <Katex tex="x=a" /> fixed, and the green slice keeps
          {" "}<Katex tex="y=b" /> fixed. Each highlighted curve is an ordinary one-variable graph hiding inside the surface.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why partials are familiar slopes",
      sceneId: "slicer",
      body: (
        <>
          <WhyCallout>
            <p>
              A partial derivative converts a multivariable question into a one-variable question by slicing the surface.
              You are not memorizing a new kind of slope. You are choosing a plane and taking the old slope inside it.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>When computing <Katex tex="f_x(a,b)" />, why should <Katex tex="y" /> behave like a constant?</p>}
            answer={<p>Because the slice is the curve formed by holding <Katex tex="y=b" /> fixed while only <Katex tex="x" /> changes.</p>}
          />
        </>
      ),
    },
    {
      id: "flat",
      title: "Zoom until curved means flat",
      sceneId: "zoom",
      body: (
        <p>
          Drag the point and increase the zoom. A differentiable surface behaves like its best plane when you look close
          enough, just as a smooth curve behaves like its tangent line.
        </p>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "zoom",
      body: (
        <>
          <WriteOnEquation tex="f_x(a,b)=\lim_{h\to0}{f(a+h,b)-f(a,b)\over h}" />
          <WriteOnEquation tex="L(x,y)=f(a,b)+f_x(a,b)(x-a)+f_y(a,b)(y-b)" />
          <RigorBlock>
            <p>
              The first limit is the ordinary difference quotient along the line <Katex tex="y=b" />. The linear
              approximation adds the two first-order changes: one from moving in <Katex tex="x" />, one from moving in
              {" "}<Katex tex="y" />. Differentiability says the leftover error is tiny compared with the step length.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "zoom",
      body: (
        <p>
          A partial derivative is the slope of a slice. Differentiability means the surface becomes plane-like under
          enough zoom. The next lesson asks which slice climbs fastest.
        </p>
      ),
    },
  ],
};

export default partialDerivatives;
