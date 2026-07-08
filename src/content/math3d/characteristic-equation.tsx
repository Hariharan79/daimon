import { BasisMixer } from "@/components/scenes/math3d/characteristic-equation/BasisMixer";
import { EquationToPolynomial } from "@/components/scenes/math3d/characteristic-equation/EquationToPolynomial";
import { RootDragger } from "@/components/scenes/math3d/characteristic-equation/RootDragger";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const characteristicEquation: Lesson = {
  slug: "characteristic-equation",
  title: "Why e^rt",
  titleParts: ["Why ", { tex: "e^{rt}" }],
  tagline: "Exponentials turn constant-coefficient differential equations into algebra.",
  order: 4,
  marquee: true,
  scenes: {
    basis: BasisMixer,
    morph: EquationToPolynomial,
    roots: RootDragger,
  },
  sections: [
    {
      id: "hook",
      title: "A two-dimensional solution space",
      sceneId: "basis",
      body: (
        <p>
          A homogeneous second-order linear equation does not ask for one magic curve. It asks for a plane of curves:
          find two independent building blocks, then mix them with two constants.
        </p>
      ),
    },
    {
      id: "superposition",
      title: "Linearity lets solutions blend",
      sceneId: "basis",
      body: (
        <p>
          Move <Katex tex="c_1" /> and <Katex tex="c_2" />. Because the equation is linear, scaling a solution and
          adding another solution keeps every term balanced at zero.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why try an exponential?",
      sceneId: "morph",
      body: (
        <>
          <WhyCallout>
            <p>
              <Katex tex="e^{rt}" /> is the natural guess because its derivatives are proportional to itself:
              differentiation only multiplies by <Katex tex="r" />. That turns a differential equation into a
              polynomial condition on <Katex tex="r" />.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>What happens to <Katex tex="e^{rt}" /> after two derivatives?</p>}
            answer={<p>It becomes <Katex tex="r^2e^{rt}" />. The common nonzero factor <Katex tex="e^{rt}" /> can be divided out.</p>}
          />
        </>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "morph",
      body: (
        <>
          <WriteOnEquation tex="a y''+b y'+c y=0" />
          <WriteOnEquation tex="y=e^{rt}\quad\Longrightarrow\quad y'=r e^{rt},\; y''=r^2 e^{rt}" />
          <WriteOnEquation tex="(a r^2+b r+c)e^{rt}=0" />
          <RigorBlock>
            <p>
              Since <Katex tex="e^{rt}" /> is never zero, the only way the substituted equation can vanish for every
              {" "}<Katex tex="t" /> is for <Katex tex="a r^2+b r+c=0" />. The roots name the exponential building blocks.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "complex",
      title: "Rotation projected becomes oscillation",
      sceneId: "roots",
      body: (
        <p>
          Drag the root <Katex tex="r=\alpha+\beta i" />. The real part <Katex tex="\alpha" /> controls the envelope
          {" "}<Katex tex="e^{\alpha t}" />. The imaginary part <Katex tex="\beta" /> is rotation speed, and projecting
          that rotation onto the real axis gives the cosine wave.
        </p>
      ),
    },
    {
      id: "cases",
      title: "The cases are one family",
      sceneId: "roots",
      body: (
        <p>
          Slide onto the real axis and the oscillation un-rotates into a pure exponential. Move left for decay, right
          for growth, and up or down for frequency. The familiar root cases are boundaries in one continuous picture.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "roots",
      body: (
        <p>
          The characteristic equation works because <Katex tex="e^{rt}" /> makes differentiation act like
          multiplication by <Katex tex="r" />. Once roots live in the complex plane, qualitative behavior is geometry.
        </p>
      ),
    },
  ],
};

export default characteristicEquation;
