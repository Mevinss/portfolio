import { useState } from "react";
import { SKILLS } from "./data.js";
const C = 200, R = 140, MAX = 10, N = SKILLS.length;
const pt = (i, r) => { const a = -Math.PI / 2 + i * Math.PI * 2 / N; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
const poly = (f) => SKILLS.map((_, i) => pt(i, f(i)).join(",")).join(" ");

export default function Radar({ lang, t }) {
  const [on, setOn] = useState(0);
  const s = SKILLS[on];
  return (
    <div className="radar">
      <svg viewBox="-75 10 550 385" role="group" aria-label={t.statsH}>
        {[1, 2, 3, 4, 5].map((k) => <polygon key={k} className={"ring" + (k === 5 ? " outer" : "")} points={poly(() => R * k / 5)} />)}
        {SKILLS.map((_, i) => <line key={i} className={"axis" + (on === i ? " on" : "")} x1={C} y1={C} x2={pt(i, R)[0]} y2={pt(i, R)[1]} />)}
        <polygon className="shape" points={poly((i) => R * SKILLS[i].value / MAX)} />
        {SKILLS.map((k, i) => {
          const [x, y] = pt(i, R * k.value / MAX), [lx, ly] = pt(i, R + 24);
          const pick = () => setOn(i);
          const words = k.name[lang].split(" ");
          if (words.length > 2) words.splice(0, 2, words[0] + " " + words[1]); // no one-letter lines
          const anchor = Math.abs(lx - C) < 10 ? "middle" : lx > C ? "start" : "end";
          return (
            <g key={i} className={"node" + (on === i ? " on" : "")} tabIndex="0" role="button" aria-label={`${k.name[lang]}: ${k.value}/10`} onPointerEnter={pick} onClick={pick} onFocus={pick}>
              <circle cx={x} cy={y} r="18" fill="transparent" /><circle cx={lx} cy={ly} r="30" fill="transparent" />
              <circle className="dot" cx={x} cy={y} r={on === i ? 8 : 4} />
              <text x={lx} y={ly + (ly < C - R ? -6 : 4)} textAnchor={anchor}>
                {words.map((w, n) => <tspan key={n} x={lx} dy={n ? 17 : 0}>{w}</tspan>)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="panel used" aria-live="polite">
        <div className="score"><strong>{s.name[lang]}</strong><b>{s.value}<small>/10</small></b></div>
        <div className="meter" aria-hidden="true">{Array.from({ length: MAX }, (_, k) => <i key={on + "-" + k} className={k < s.value ? "full" : ""} style={{ "--k": k }} />)}</div>
        <p>{t.where}</p>
        <ul key={on}>{s.used.map((p, k) => <li key={p} style={{ "--k": k }}>{p}</li>)}</ul>
      </div>
    </div>
  );
}
