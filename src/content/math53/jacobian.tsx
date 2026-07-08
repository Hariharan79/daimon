import { FubiniSlices } from "@/components/scenes/math53/jacobian/FubiniSlices";
import { JacobianWarp } from "@/components/scenes/math53/jacobian/JacobianWarp";
import { PolarCells } from "@/components/scenes/math53/jacobian/PolarCells";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const jacobian: Lesson = {
  slug: "jacobian",
  title: "Why the stretch factor",
  tagline: "A Jacobian is the area of one tiny warped cell.",
  order: 6,
  marquee: true,
  scenes: { slices: FubiniSlices, polar: PolarCells, warp: JacobianWarp },
  sections: [
    {
      id: "hook",
      title: "Volume as bread",
      sceneId: "slices",
      body: (
        <p>
          A double integral is not a new kind of arithmetic. It is a pile of tiny boxes under a surface. Fubini says you
          can count those boxes by slicing the pile like bread, then adding the slice areas.
        </p>
      ),
    },
    {
      id: "polar",
      title: "The first stretch factor",
      sceneId: "polar",
      body: (
        <p>
          In polar coordinates, equal changes in <Katex tex="r" /> and <Katex tex="\theta" /> do not make equal squares.
          Drag <Katex tex="r" /> outward: the angular edge gets longer, so the tiny area becomes
          {" "}<Katex tex="r\,dr\,d\theta" />.
        </p>
      ),
    },
    {
      id: "play",
      title: "Watch one cell warp",
      sceneId: "warp",
      body: (
        <p>
          Drag across the left grid to choose one tiny <Katex tex="(u,v)" /> cell. The right panel shows its image under
          {" "}<Katex tex="T" />. As the resolution increases, the curved image cell is better approximated by the
          parallelogram spanned by the two tangent vectors.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why the determinant appears",
      sceneId: "warp",
      body: (
        <>
          <WhyCallout>
            <p>
              Zoom in far enough and every smooth transformation looks linear. A tiny square with side lengths
              {" "}<Katex tex="du" /> and <Katex tex="dv" /> maps to a tiny parallelogram with edge vectors
              {" "}<Katex tex="T_u\,du" /> and <Katex tex="T_v\,dv" />. Its area is <Katex tex="|J|\,du\,dv" />.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>What should happen to the area factor if the map squashes a whole direction flat?</p>}
            answer={
              <p>
                The parallelogram collapses to area <Katex tex="0" />, so the determinant must be
                {" "}<Katex tex="0" />. That is exactly what a zero Jacobian signals.
              </p>
            }
          />
        </>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "warp",
      body: (
        <>
          <WriteOnEquation tex="dA_{xy}\approx \left|\det\begin{pmatrix}x_u&x_v\\y_u&y_v\end{pmatrix}\right|\,du\,dv" />
          <WriteOnEquation tex="\iint_R f(x,y)\,dA=\iint_S f(T(u,v))\,|J_T(u,v)|\,du\,dv" />
          <RigorBlock>
            <p>
              The columns of the derivative matrix are <Katex tex="T_u=\langle x_u,y_u\rangle" /> and
              {" "}<Katex tex="T_v=\langle x_v,y_v\rangle" />. The determinant measures the signed area of the
              parallelogram they span. The absolute value keeps area positive while preserving the local stretch.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "warp",
      body: (
        <p>
          The Jacobian is not a correction factor pasted onto an integral. It is the area of one tiny transformed cell.
          In the next lesson, the same local dot-product thinking follows a path through a vector field.
        </p>
      ),
    },
  ],
};

export default jacobian;
