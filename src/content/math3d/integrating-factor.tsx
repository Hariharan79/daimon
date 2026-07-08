import { CoolingCup } from "@/components/scenes/math3d/integrating-factor/CoolingCup";
import { MixingTank } from "@/components/scenes/math3d/integrating-factor/MixingTank";
import { ProductRuleReverse } from "@/components/scenes/math3d/integrating-factor/ProductRuleReverse";
import { Katex } from "@/components/ui/Katex";
import { PauseAndPonder } from "@/components/ui/PauseAndPonder";
import { RigorBlock } from "@/components/ui/RigorBlock";
import { WhyCallout } from "@/components/ui/WhyCallout";
import { WriteOnEquation } from "@/components/ui/WriteOnEquation";
import type { Lesson } from "../types";

export const integratingFactor: Lesson = {
  slug: "integrating-factor",
  title: "Reverse-engineering the product rule",
  tagline: "The integrating factor is chosen so the left side collapses into one derivative.",
  order: 2,
  scenes: {
    cooling: CoolingCup,
    product: ProductRuleReverse,
    tank: MixingTank,
  },
  sections: [
    {
      id: "hook",
      title: "A cup cools by its gap",
      sceneId: "cooling",
      body: (
        <p>
          A hot drink does not cool by subtracting a fixed number of degrees every minute. It cools in proportion to
          the gap from the room, which is why the curve bends toward an ambient asymptote instead of crashing through it.
        </p>
      ),
    },
    {
      id: "linear-shape",
      title: "The shape we want to solve",
      sceneId: "cooling",
      body: (
        <p>
          Many first-order models can be rearranged as <Katex tex="y'+p(x)y=q(x)" />. The annoyance is the
          {" "}<Katex tex="p(x)y" /> term: it couples the unknown function back into its own rate.
        </p>
      ),
    },
    {
      id: "why",
      title: "Invent the missing product",
      sceneId: "product",
      body: (
        <>
          <WhyCallout>
            <p>
              The integrating factor <Katex tex="\mu" /> is not guessed forward. It is chosen backward so that
              {" "}<Katex tex="\mu y'+\mu p y" /> becomes the product-rule expansion of <Katex tex="(\mu y)'" />.
            </p>
          </WhyCallout>
          <PauseAndPonder
            question={<p>If <Katex tex="(\mu y)'=\mu y'+\mu' y" />, what must <Katex tex="\mu'" /> equal?</p>}
            answer={<p>It must equal <Katex tex="\mu p" />. That requirement is separable, so <Katex tex="\mu=e^{\int p(x)\,dx}" />.</p>}
          />
        </>
      ),
    },
    {
      id: "formalize",
      title: "Formalize",
      sceneId: "product",
      body: (
        <>
          <WriteOnEquation tex="\mu y'+\mu p y=\mu q" />
          <WriteOnEquation tex="\mu'=\mu p \quad\Longrightarrow\quad \mu=e^{\int p(x)\,dx}" />
          <WriteOnEquation tex="(\mu y)'=\mu q" />
          <RigorBlock>
            <p>
              Multiplying the original equation by <Katex tex="\mu" /> gives <Katex tex="\mu y'+\mu p y=\mu q" />.
              Choose <Katex tex="\mu" /> so <Katex tex="\mu p=\mu'" />. Then the left side is exactly
              {" "}<Katex tex="\mu y'+\mu' y" />, which is <Katex tex="(\mu y)'" />.
            </p>
          </RigorBlock>
        </>
      ),
    },
    {
      id: "tank",
      title: "A tank keeps the bookkeeping honest",
      sceneId: "tank",
      body: (
        <p>
          In a mixing tank, solute enters at one rate and leaves at a rate proportional to the current concentration.
          That outflow term is the same linear structure: current amount affects current rate.
        </p>
      ),
    },
    {
      id: "recap",
      title: "The thing to keep",
      sceneId: "product",
      body: (
        <p>
          The integrating factor is reverse-engineered product-rule bookkeeping. You multiply by the one
          {" "}<Katex tex="\mu" /> that turns a scattered left side into one derivative.
        </p>
      ),
    },
  ],
};

export default integratingFactor;
