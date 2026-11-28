import { ArrowRight, FlaskConical, ShieldCheck, Sprout } from "lucide-react";
import { Card } from "../components/ui/Card";
import { ButtonLink } from "../components/ui/Button";
import { Reveal } from "../components/ui/Reveal";
import { usePageTitle } from "../hooks/usePageTitle";

const STAGES = [
  { title: "1. Foundation", text: "Web, gateway, tiny Transformer, honest tooling.", now: true },
  { title: "2. Tokenizer and data", text: "Trained tokenizer, licensed and documented data." },
  { title: "3. First real model", text: "Small model on rented GPUs, measured on held out data." },
  { title: "4. Own inference", text: "David AI answers from the lab's own model." },
];

export function HomePage() {
  usePageTitle("");
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <span className="eyebrow">Independent AI research platform</span>
          <h1>Build an AI from the ground up, in the open.</h1>
          <p className="lead">
            A research platform that starts with a small language model and grows one measured experiment at a time.
            Data, training, evaluation and inference are separate, testable systems.
          </p>
          <div className="hero-actions">
            <ButtonLink to="/playground" variant="primary">Try the Playground <ArrowRight size={16} aria-hidden /></ButtonLink>
            <ButtonLink to="/research">Read the research plan</ButtonLink>
          </div>
          <div className="stage" aria-label="Current stage">
            {STAGES.map((s) => (
              <div key={s.title} className={s.now ? "on" : undefined}>
                <strong>{s.title}{s.now ? " (now)" : ""}</strong>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap">
        <Reveal>
          <span className="eyebrow">Approach</span>
          <h2 style={{ marginTop: 12, maxWidth: "22ch" }}>Small steps you can check.</h2>
        </Reveal>
        <div className="grid cols-3" style={{ marginTop: 32 }}>
          <Reveal><Card hover><Sprout aria-hidden style={{ color: "var(--accent-strong)" }} /><h3 style={{ marginTop: 14 }}>Progressive scaling</h3><p>Prove the code on a CPU, then spend compute only when a written plan says why.</p></Card></Reveal>
          <Reveal delay={0.08}><Card hover><ShieldCheck aria-hidden style={{ color: "var(--accent-strong)" }} /><h3 style={{ marginTop: 14 }}>Honest by design</h3><p>No invented benchmarks, users or results. Demos are labelled as demos, in the interface and in the API.</p></Card></Reveal>
          <Reveal delay={0.16}><Card hover><FlaskConical aria-hidden style={{ color: "var(--accent-strong)" }} /><h3 style={{ marginTop: 14 }}>Separate systems</h3><p>Product UI, gateway, model runtime, training, datasets and evaluation each have their own boundary.</p></Card></Reveal>
        </div>
      </section>

      <section className="section wrap">
        <Card style={{ display: "grid", gap: 14 }}>
          <span className="eyebrow">First application</span>
          <h2>David AI, the portfolio assistant</h2>
          <p className="lead">David AI will introduce a portfolio owner, answer questions from approved notes and point visitors to the right section. Today it runs on a clearly labelled keyword demo while the lab's own model is built.</p>
          <div><ButtonLink to="/playground">Open the Playground</ButtonLink></div>
        </Card>
      </section>
    </>
  );
}
