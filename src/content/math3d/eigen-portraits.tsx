import { EigenExplorer } from "@/components/scenes/math3d/eigen-portraits/EigenExplorer";
import { Unrolling } from "@/components/scenes/math3d/eigen-portraits/Unrolling";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const eigenPortraits: Lesson = {
  slug: "eigen-portraits",
  title: "Straight lines hidden in the swirl",
  tagline: "Eigenvectors are the directions a linear flow stretches without rotating.",
  order: 7,
  marquee: true,
  scenes: {
    unroll: Unrolling,
    explorer: EigenExplorer,
  },
  sections: [
    {
      id: "hook",
      title: "A second-order equation is a system",
      sceneId: "unroll",
      body: (
        <p>
          Instead of tracking only position, track position and velocity together. The old equation becomes a motion
          rule for a point in a plane, which means the whole story can be seen as a phase portrait.
        </p>
      ),
    },
    {
      id: "unroll",
      title: "Unroll the scalar equation",
      sceneId: "unroll",
      body: (
        <p>
          Let <Katex tex="x_1=y" /> and <Katex tex="x_2=y'" />. Then a single equation involving
          {" "}<Katex tex="y''" /> turns into two first-order instructions. This is why systems are not a new subject so
          much as a new coordinate system for the old one.
        </p>
      ),
    },
    {
      id: "play",
      title: "Drag the skeleton",
      sceneId: "explorer",
      body: (
        <p>
          Change the entries of <Katex tex="A" />, use the preset buttons, drag an eigenvalue, and click the phase
          plane to drop trajectories. When the eigenvalues are real, bold lines appear. When they become complex, the
          lines vanish and rotation takes over.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why eigenvectors are special",
      sceneId: "explorer",
      body: (
        <>
          <WhyCallout>
            <p>
              An eigenvector is a direction that <Katex tex="A" /> does not rotate. Start exactly on that line and the
              velocity points along the same line, so the solution stays straight forever and only scales like
              {" "}<Katex tex="e^{\lambda t}" />.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>Why do complex eigenvalues make spirals instead of eigenvector lines?</p>}
            answer={<p>There is no real direction that survives unchanged. The flow always rotates the state, and the real part of <Katex tex="\lambda" /> decides whether that rotation shrinks, grows, or stays neutral.</p>}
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
          <WriteOnEquation tex="\mathbf{x}'=A\mathbf{x}" />
          <WriteOnEquation tex="\mathbf{x}(t)=\mathbf{v}e^{\lambda t}" />
          <WriteOnEquation tex="A\mathbf{v}=\lambda\mathbf{v}" />
          <RigorBlock>
            <p>
              Substituting <Katex tex="\mathbf{x}=\mathbf{v}e^{\lambda t}" /> gives
              {" "}<Katex tex="\lambda\mathbf{v}e^{\lambda t}=A\mathbf{v}e^{\lambda t}" />. Since the exponential factor
              is never zero, the differential equation reduces to the linear algebra condition
              {" "}<Katex tex="A\mathbf{v}=\lambda\mathbf{v}" />.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "taxonomy",
      title: "The portrait names are geometry",
      sceneId: "explorer",
      body: (
        <p>
          A saddle has real eigenvalues with opposite signs. A node has real eigenvalues pulling or pushing along
          invariant lines. A spiral has complex eigenvalues, so every direction rotates. A center is the special case
          where the real part is zero.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "explorer",
      body: (
        <p>
          Eigenvectors are the straight-line solutions hiding inside a linear flow. Eigenvalues say whether those
          lines grow, decay, flip into saddles, or disappear into rotation. Next, Laplace transforms move the same
          calculus problem into a different world where algebra is easier.
        </p>
      ),
    },
  ],
};

export default eigenPortraits;
