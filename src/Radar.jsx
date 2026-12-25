import { useState } from "react";
import { SKILLS } from "./data.js";
const C = 200, R = 140, MAX = 6;
const pt = (i, r) => { const a = -Math.PI / 2 + i * Math.PI * 2 / SKILLS.length; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
const poly = (f) => SKILLS.map((_, i) => pt(i, f(i)).join(",")).join(" ");
export default function Radar() {
  const [on, setOn] = useState(0);
  return (
    <div className="radar">
      <svg viewBox="-50 20 500 360" role="group" aria-label="Skills radar">
        {[1, 2, 3, 4, 5, 6].map((k) => <polygon key={k} className="ring" points={poly(() => R * k / MAX)} />)}
        {SKILLS.map((_, i) => <line key={i} className={"axis" + (on === i ? " on" : "")} x1={C} y1={C} x2={pt(i, R)[0]} y2={pt(i, R)[1]} />)}
        <polygon className="shape" points={poly((i) => R * SKILLS[i][1].length / MAX)} />
        {SKILLS.map(([name, list], i) => {
          const [x, y] = pt(i, R * list.length / MAX), [lx, ly] = pt(i, R + 26);
          const pick = () => setOn(i);
          return (
            <g key={name} className={"node" + (on === i ? " on" : "")} tabIndex="0" role="button" aria-label={`${name}: ${list.length}`} onPointerEnter={pick} onClick={pick} onFocus={pick}>
              <circle cx={x} cy={y} r="18" fill="transparent" /><circle className="dot" cx={x} cy={y} r={on === i ? 9 : 5} />
              <text x={lx} y={ly + 5} textAnchor={Math.abs(lx - C) < 10 ? "middle" : lx > C ? "start" : "end"}>{name}</text>
            </g>
          );
        })}
      </svg>
      <div className="used" aria-live="polite">
        <strong>{SKILLS[on][0]}</strong>
        <ul key={on}>{SKILLS[on][1].map((p, k) => <li key={p} style={{ "--k": k }}>{p}</li>)}</ul>
      </div>
    </div>
  );
}
