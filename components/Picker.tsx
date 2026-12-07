"use client";
import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  label: string;
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  multi?: boolean;
  placeholder?: string;
};

const norm = (s: string) => s.trim().toLowerCase();

export default function Picker({ label, options, value, onChange, multi = true, placeholder = "Select or type your own" }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const has = (o: string) => value.some((v) => norm(v) === norm(o));
  const canon = (t: string) => options.find((o) => norm(o) === norm(t)) ?? t.trim();

  // Adds what you typed (or several comma-separated items). Works for options and your own words.
  function addMany(tokens: string[]) {
    const clean = tokens.map(canon).filter(Boolean);
    if (!clean.length) return;
    if (!multi) { onChange([clean[0]]); setOpen(false); setQ(""); return; }
    const next = [...value];
    clean.forEach((t) => { if (!next.some((v) => norm(v) === norm(t))) next.push(t); });
    onChange(next);
    setQ("");
  }
  function toggle(o: string) {
    if (multi) onChange(has(o) ? value.filter((v) => norm(v) !== norm(o)) : [...value, o]);
    else { onChange([o]); setOpen(false); }
    setQ("");
  }
  const remove = (o: string) => onChange(value.filter((v) => v !== o));

  // Clicking outside closes the list and keeps anything you typed, so it is never lost.
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) { if (q.trim()) addMany([q]); setOpen(false); }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  });

  const shown = useMemo(() => options.filter((o) => norm(o).includes(norm(q))), [options, q]);
  const typed = q.trim();
  const isNew = !!typed && !options.some((o) => norm(o) === norm(typed)) && !has(typed);

  return (
    <div className="lbl" ref={ref}>
      <span>{label}</span>
      <div className="pk">
        <div className={`pk-box ${open ? "open" : ""}`} onClick={() => setOpen(true)}>
          {value.map((v) => (
            <span className="pk-chip" key={v}>{v}
              <button type="button" aria-label={`Remove ${v}`} onClick={(e) => { e.stopPropagation(); remove(v); }}>×</button>
            </span>
          ))}
          <input
            className="pk-in"
            value={q}
            placeholder={value.length ? (multi ? "Add more or type your own…" : "") : placeholder}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              const v = e.target.value;
              if (multi && v.includes(",")) { const parts = v.split(","); addMany(parts.slice(0, -1)); setQ(parts[parts.length - 1]); }
              else setQ(v);
              setOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              if (e.key === "Backspace" && !q && multi && value.length) remove(value[value.length - 1]);
              if (e.key === "Enter") { e.preventDefault(); addMany([q]); }
            }}
          />
          {typed && <button type="button" className="pk-addbtn" onClick={(e) => { e.stopPropagation(); addMany([q]); }}>+ Add</button>}
          <span className="pk-caret" aria-hidden="true">▾</span>
        </div>
        {open && (
          <div className="pk-panel">
            {isNew && <button type="button" className="pk-opt add" onClick={() => addMany([q])}>+ Add “{typed}” as your own</button>}
            {shown.map((o) => (
              <button type="button" key={o} className={`pk-opt ${has(o) ? "on" : ""}`} onClick={() => toggle(o)}>
                <span>{o}</span>{has(o) && <b>✓</b>}
              </button>
            ))}
            {!shown.length && !isNew && <p className="pk-empty">Nothing found. Type your own and press Enter.</p>}
            <p className="pk-hint">Can’t find it? Type your own and press Enter or click + Add.{multi ? " Use commas to add several." : ""}</p>
          </div>
        )}
      </div>
    </div>
  );
}