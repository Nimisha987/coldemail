import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import { Reveal } from "@/components/Client";
import { Marquee, Stats, Compare, Signals } from "@/components/Extra";
import { Features, Steps, Faq, Cta } from "@/components/Sections";

export default function Home() {
  return (
    <main>
      <Hero nav={<Nav />} />
      <Marquee />
      <Reveal><Stats /></Reveal>
      <Reveal><Compare /></Reveal>
      <Reveal><Features /></Reveal>
      <Reveal><Signals /></Reveal>
      <Reveal><Steps /></Reveal>
      <Reveal><Faq /></Reveal>
      <Reveal><Cta /></Reveal>
      <p className="foot">Proofr Reach. Built for the Proofr internship assignment.</p>
    </main>
  );
}