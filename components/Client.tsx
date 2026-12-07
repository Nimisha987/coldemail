"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className="rv">{children}</div>;
}

export function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min((t - t0) / 1500, 1);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

const SEG: { t: string; m?: boolean }[] = [
  { t: "Hi Asha,\n\nI noticed we both studied at " }, { t: "IIT Madras", m: true },
  { t: ". I spent two years on payments at " }, { t: "Razorpay", m: true },
  { t: " and love what ExampleFin’s building.\n\nOpen to a 15-minute chat this week?" },
];
const TOTAL = SEG.reduce((a, s) => a + s.t.length, 0);

export function Typewriter() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setI(TOTAL); return; }
    const id = setInterval(() => setI((v) => (v >= TOTAL + 70 ? 0 : v + 1)), 34);
    return () => clearInterval(id);
  }, []);
  let left = i;
  return (
    <div className="tw">
      {SEG.map((s, k) => {
        const part = s.t.slice(0, Math.max(0, left));
        left -= s.t.length;
        return s.m ? (part ? <mark key={k}>{part}</mark> : null) : <span key={k}>{part}</span>;
      })}
      <span className="caret" />
    </div>
  );
}

export function Spotlight() {
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(".hero");
    if (!el) return;
    const mv = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    window.addEventListener("mousemove", mv);
    return () => window.removeEventListener("mousemove", mv);
  }, []);
  return null;
}