import { ResonanceLab } from "@/components/scenes/math3d/resonance/ResonanceLab";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const resonance: Lesson = {
  slug: "resonance",
  title: "Pushing in rhythm",
  tagline: "A well-timed force can add energy faster than the spring can forget it.",
  order: 6,
  marquee: true,
  scenes: {
    lab: ResonanceLab,
  },
  sections: [
    {
      id: "hook",
      title: "Small pushes can become huge",
      sceneId: "lab",
      body: (
        <p>
          A child on a swing does not need one enormous shove. Small pushes, timed with the swing, keep adding to the
          motion already there. A driven spring is the cleanest version of that idea.
        </p>
      ),
    },
    {
      id: "play",
      title: "Sweep the driving rhythm",
      sceneId: "lab",
      body: (
        <p>
          Move the forcing frequency <Katex tex="\omega" /> and the damping <Katex tex="c" />. Each tried
          {" "}<Katex tex="\omega" /> leaves a dot on the amplitude curve. Low damping makes a sharp peak near the natural
          frequency <Katex tex="\omega_0" />; high damping spreads the peak into a broad hill.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why the peak appears",
      sceneId: "lab",
      body: (
        <>
          <WhyCallout>
            <p>
              Pure resonance happens because the usual cosine guess collides with a homogeneous solution. The cure is
              the same repeated-root cure as before: multiply by <Katex tex="t" />. That factor is visible as a
              linearly growing envelope.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>If every push lands in phase with the current motion, where can cancellation come from?</p>}
            answer={<p>In the ideal undamped model, it cannot. Each cycle adds energy with the same sign, so the amplitude grows like the <Katex tex="t" /> factor.</p>}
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
          <WriteOnEquation tex="m x''+c x'+k x=F_0\cos(\omega t)" />
          <WriteOnEquation tex="\omega_0=\sqrt{k/m}" />
          <WriteOnEquation tex="A(\omega)=\frac{F_0}{\sqrt{(k-m\omega^2)^2+(c\omega)^2}}" />
          <RigorBlock>
            <p>
              With <Katex tex="c=0" /> and <Katex tex="\omega=\omega_0" />, the forcing term sits inside the
              homogeneous solution space. The particular solution must be nudged to
              {" "}<Katex tex="t\sin(\omega_0 t)" /> or <Katex tex="t\cos(\omega_0 t)" />, so the envelope grows without a
              bound in the ideal equation.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "tacoma",
      title: "Constructive interference with yourself",
      sceneId: "lab",
      body: (
        <p>
          Resonance is not mystical. It is constructive interference repeated with your own past motion. The Tacoma
          Narrows story is dramatic because wind kept feeding a structure near a mode it was already happy to move in.
        </p>
      ),
    },
    {
      id: "sanity",
      title: "A sanity check",
      sceneId: "lab",
      body: (
        <p>
          Set <Katex tex="c" /> close to zero, put <Katex tex="\omega" /> near <Katex tex="\omega_0" />, and the mass
          tries to leave the panel. Raise <Katex tex="c" /> and the same timing still matters, but each cycle forgets
          enough energy to cap the response.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "lab",
      body: (
        <p>
          Resonance is the repeated-root <Katex tex="t" /> bump showing up as physics. The next lesson turns the same
          root-location idea into a two-dimensional flow, where eigenvectors become the hidden skeleton.
        </p>
      ),
    },
  ],
};

export default resonance;
