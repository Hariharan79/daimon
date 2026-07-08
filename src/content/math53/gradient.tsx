import { GradientDial } from "@/components/scenes/math53/gradient/GradientDial";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const gradient: Lesson = {
  slug: "gradient",
  title: "Why steepest ascent",
  tagline: "The gradient points uphill because every directional derivative is its shadow.",
  order: 4,
  marquee: true,
  scenes: { dial: GradientDial },
  sections: [
    {
      id: "hook",
      title: "Which way should you step?",
      sceneId: "dial",
      body: (
        <p>
          Imagine standing on a contour map in fog. You can test a direction with a tiny step, but you want the best
          uphill direction before walking. The gradient answers that question because directional derivatives are dot
          products.
        </p>
      ),
    },
    {
      id: "play",
      title: "Rotate the direction arrow",
      sceneId: "dial",
      body: (
        <p>
          Drag the yellow arrow around the point or press play. The graph on the right plots <Katex tex="D_{\mathbf u}f" />{" "}
          against the angle. Its peak lines up when the yellow direction matches the blue gradient arrow.
        </p>
      ),
    },
    {
      id: "why",
      title: "Why steepest ascent is a cosine",
      sceneId: "dial",
      body: (
        <>
          <WhyCallout>
            <p>
              Since <Katex tex="D_{\mathbf u}f=\nabla f\cdot \mathbf u" /> and <Katex tex="|\mathbf u|=1" />, every
              directional derivative equals <Katex tex="|\nabla f|\cos\theta" />. The largest possible value happens at
              {" "}<Katex tex="\theta=0" />, when the direction points exactly along <Katex tex="\nabla f" />.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>What does the cosine formula predict if your step follows a level curve?</p>}
            answer={<p>The height change is <Katex tex="0" />, so <Katex tex="\cos\theta=0" />. The gradient must be perpendicular to the level curve.</p>}
          />
        </>
      ),
    },
    {
      id: "perpendicular",
      title: "The level curve comes for free",
      sceneId: "dial",
      body: (
        <p>
          The bright contour through the point is the no-change path. The blue gradient arrow crosses it at a right
          angle because any tangent direction along that contour has directional derivative <Katex tex="0" />.
        </p>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "dial",
      body: (
        <>
          <WriteOnEquation tex="D_{\mathbf u}f=f_x u_1+f_y u_2" />
          <WriteOnEquation tex="D_{\mathbf u}f=\nabla f\cdot \mathbf u=|\nabla f|\cos\theta" />
          <RigorBlock>
            <p>
              The vector <Katex tex="\nabla f=\langle f_x,f_y\rangle" /> packages the two partial derivatives. Dotting
              it with a unit direction <Katex tex="\mathbf u" /> measures the component of <Katex tex="\nabla f" /> in
              that direction. Because <Katex tex="\cos\theta\le 1" />, no direction can beat
              {" "}<Katex tex="|\nabla f|" />, and equality occurs only when <Katex tex="\mathbf u" /> aligns with
              {" "}<Katex tex="\nabla f" />.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "dial",
      body: (
        <p>
          The gradient is not magically uphill. It is the vector whose shadow in any unit direction equals the
          directional derivative. Maximize the shadow, and you point along the vector.
        </p>
      ),
    },
  ],
};

export default gradient;
