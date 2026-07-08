import { CancellationGrid } from "@/components/scenes/math53/unifying-theorems/CancellationGrid";
import { FTCLadder } from "@/components/scenes/math53/unifying-theorems/FTCLadder";
import { StokesMorph } from "@/components/scenes/math53/unifying-theorems/StokesMorph";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const unifyingTheorems: Lesson = {
  slug: "unifying-theorems",
  title: "The boundary tells all",
  tagline: "The big theorems are one cancellation story: interiors vanish in pairs, boundaries remain.",
  order: 9,
  marquee: true,
  scenes: { cancel: CancellationGrid, stokes: StokesMorph, ladder: FTCLadder },
  sections: [
    {
      id: "hook",
      title: "The surprise at the end",
      sceneId: "cancel",
      body: (
        <p>
          Multivariable calculus ends with formulas that look too large to remember. The way through is not memory. It
          is one picture: tile the inside, add every tiny contribution, and watch shared interior boundaries cancel in
          opposite pairs.
        </p>
      ),
    },
    {
      id: "green",
      title: "Green’s theorem is cancellation",
      sceneId: "cancel",
      body: (
        <p>
          Press play. Each cell carries a tiny circulation. When neighboring cells share an edge, one cell walks that
          edge one way and the neighbor walks it the other way. Those two contributions cancel, so only the outer
          boundary survives.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why the boundary knows the interior",
      sceneId: "cancel",
      body: (
        <>
          <WhyCallout>
            <p>
              The theorem is not saying the boundary magically contains hidden information. It says the interior was
              counted twice with opposite orientations. After all pairwise cancellations, the only uncancelled pieces
              are the ones with no neighbor: the boundary.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>Why does increasing the resolution not change the cancellation logic?</p>}
            answer={
              <p>
                Smaller cells create more shared interior edges, but every new interior edge still appears twice with
                opposite orientation. The boundary is still the only part without a partner.
              </p>
            }
          />
        </>
      ),
    },
    {
      id: "stokes",
      title: "Drape the same argument over a surface",
      sceneId: "stokes",
      body: (
        <p>
          Stokes&apos; theorem is Green&apos;s cancellation argument on a curved surface. Move the bulge slider: the surface
          changes, but the rim is the same. The total curl flux stays fixed because all the interior patch edges still
          cancel.
        </p>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "ladder",
      body: (
        <>
          <WriteOnEquation tex="\int_a^b f'(x)\,dx=f(b)-f(a)" />
          <WriteOnEquation tex="\oint_{\partial D} P\,dx+Q\,dy=\iint_D \left(Q_x-P_y\right)\,dA" />
          <WriteOnEquation tex="\oint_{\partial S}\mathbf F\cdot d\mathbf r=\iint_S (\nabla\times\mathbf F)\cdot d\mathbf S" />
          <WriteOnEquation tex="\iint_{\partial V}\mathbf F\cdot d\mathbf S=\iiint_V \nabla\cdot\mathbf F\,dV" />
          <RigorBlock>
            <p>
              The Fundamental Theorem of Calculus cancels adjacent interval endpoints. Green&apos;s theorem cancels shared
              cell edges in a region. Stokes&apos; theorem cancels shared patch edges on a surface. The Divergence Theorem
              cancels shared cube faces in a solid. Each one says an interior derivative-like sum collapses to an
              original quantity on the boundary.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "payoff",
      title: "The course folds shut",
      sceneId: "ladder",
      body: (
        <p>
          The same sentence now speaks four languages: interior accumulation becomes boundary total. That is the payoff
          of gradients, line integrals, curl, divergence, and Jacobians all at once. The machinery was built so this
          cancellation picture could finally be visible.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "ladder",
      body: (
        <p>
          Green, Stokes, and the Divergence Theorem are the Fundamental Theorem of Calculus with more geometry. Add the
          inside carefully, cancel every shared interior boundary, and the true boundary tells the whole story.
        </p>
      ),
    },
  ],
};

export default unifyingTheorems;
