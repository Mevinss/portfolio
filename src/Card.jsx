import { useState } from "react";
import portrait from "./me.webp";

// Collectible character card: tilts toward the pointer, foil follows it, flips to the back.
export default function Card({ t }) {
  const [back, setBack] = useState(false);
  const move = (e) => {
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--px", x * 100 + "%"); el.style.setProperty("--py", y * 100 + "%");
    el.style.setProperty("--ry", (x - 0.5) * 16 + "deg"); el.style.setProperty("--rx", (0.5 - y) * 12 + "deg");
  };
  const leave = (e) => ["--px", "--py", "--rx", "--ry"].forEach((p) => e.currentTarget.style.removeProperty(p));
  return (
    <div className="cardbox">
      <div className="tilt" onPointerMove={move} onPointerLeave={leave} onClick={() => setBack(!back)}>
        <div className={"tcard" + (back ? " flipped" : "")}>
          <div className="face front" aria-hidden={back}>
            <div className="art">
              <img src={portrait} alt={`${t.first} ${t.last}`} />
              <b className="lvl">LV 3</b>
            </div>
            <div className="plate">
              <strong>{t.first} {t.last}</strong>
              <span>{t.role}</span>
              <ul>{t.facts.slice(0, 3).map(([a, b]) => <li key={b}><b>{a}</b><small>{b}</small></li>)}</ul>
            </div>
          </div>
          <div className="face rear" aria-hidden={!back}>
            <strong>{t.first}</strong>
            <p>{t.lead}</p>
            <p>{t.facts[3][0]}. {t.facts[3][1]}.</p>
            <p>{t.status}</p>
          </div>
          <i className="foil" aria-hidden="true" />
        </div>
      </div>
      <button className="flip" aria-pressed={back} onClick={() => setBack(!back)}>{back ? t.flipBack : t.flip}</button>
    </div>
  );
}
