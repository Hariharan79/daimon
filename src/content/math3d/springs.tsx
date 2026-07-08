import { MethodMatch } from "@/components/scenes/math3d/springs/MethodMatch";
import { SpringLab } from "@/components/scenes/math3d/springs/SpringLab";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const springs: Lesson = {
  slug: "springs",
  title: "The spring knows algebra",
  tagline: "The discriminant is the difference between oozing back and ringing through equilibrium.",
  order: 5,
  marquee: true,
  scenes: {
    lab: SpringLab,
    methods: MethodMatch,
  },
  sections: [
    {
      id: "hook",
      title: "A block tells you the root case",
      sceneId: "lab",
      body: (
        <p>
          Push a mass down and let go. Sometimes it rings through rest, sometimes it crawls back, and sometimes it
          returns as fast as possible without crossing. The same three behaviors are already encoded in the roots of
          one algebraic equation.
        </p>
      ),
    },
    {
      id: "play",
      title: "Slide through the cases",
      sceneId: "lab",
      body: (
        <p>
          Move <Katex tex="m" />, <Katex tex="k" />, and <Katex tex="c" />. Watch the physical spring, the graph of
          {" "}<Katex tex="x(t)" />, the discriminant map, and the complex roots move together. Underdamped, critical, and
          overdamped are not separate recipes; they are regions of one picture.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why algebra becomes motion",
      sceneId: "lab",
      body: (
        <>
          <WhyCallout>
            <p>
              The spring equation has the same characteristic-root geometry as the last lesson. Complex roots mean a
              rotating exponential, so the mass overshoots and oscillates. Real roots have no rotation left, so the
              motion is a blend of decays.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>What should happen when the two roots meet exactly on the real axis?</p>}
            answer={<p>The oscillation has just disappeared, but the two decays have also collapsed into one direction. The missing independent solution is the familiar <Katex tex="t e^{rt}" /> correction.</p>}
          />
        </>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "lab",
      body: (
        <>
          <WriteOnEquation tex="m x''+c x'+k x=0" />
          <WriteOnEquation tex="x=e^{rt}\quad\Longrightarrow\quad m r^2+c r+k=0" />
          <WriteOnEquation tex="\Delta=c^2-4mk" />
          <RigorBlock>
            <p>
              If <Katex tex="\Delta<0" />, the roots are <Katex tex="\alpha\pm \beta i" />, so
              {" "}<Katex tex="x(t)" /> carries the envelope <Katex tex="e^{\alpha t}" /> and a sinusoidal projection. If
              {" "}<Katex tex="\Delta>0" />, both roots are real and the solution is a sum of two exponentials. If
              {" "}<Katex tex="\Delta=0" />, one root repeats and the second basis function is <Katex tex="t e^{rt}" />.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "forcing",
      title: "When a force joins in",
      sceneId: "methods",
      body: (
        <p>
          Nonhomogeneous equations add one particular solution to the complementary motion. Undetermined coefficients
          works when the forcing family is closed under derivatives; variation of parameters works by letting the old
          constants move.
        </p>
      ),
    },
    {
      id: "sanity",
      title: "A sanity check",
      sceneId: "lab",
      body: (
        <p>
          Turn <Katex tex="c" /> near zero and the roots almost sit on a vertical line: little decay, lots of ringing.
          Push <Katex tex="c" /> high and the roots separate on the real axis: no rotation, just a slow return.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "lab",
      body: (
        <p>
          A damped spring is the characteristic equation made physical. The discriminant is not a test to memorize; it
          is the boundary where rotating roots turn into real decay. Next, an outside rhythm starts feeding energy back
          into this same system.
        </p>
      ),
    },
  ],
};

export default springs;
