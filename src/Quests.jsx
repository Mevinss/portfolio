import { useState } from "react";
import { PROJECTS, LINKS } from "./data.js";
import Demo from "./demos.jsx";

// Level select: pick a quest on the left, play with it on the right.
export default function Quests({ lang, t }) {
  const [n, setN] = useState(0);
  const p = PROJECTS[n], [task, how, result] = p[lang];
  return (
    <>
      <div className="quests">
        <div className="qlist">
          {PROJECTS.map((q, k) => (
            <button key={q.name} aria-pressed={k === n} onClick={() => setN(k)}>
              <strong>{q.name}</strong><span>{q[lang][0]}</span>
            </button>
          ))}
        </div>
        <article className="panel stage" key={p.name}>
          <div className="demo"><Demo kind={p.demo} lang={lang} t={t} /></div>
          <h3>{p.name}</h3>
          <p className="task">{task}</p>
          <p>{how}</p>
          <p className="result"><b>{t.reward}</b>{result}</p>
          <div className="actions">
            <a className="btn" href={p.url} target="_blank" rel="noopener">{t.code}</a>
            {p.live && <a className="btn main" href={p.live} target="_blank" rel="noopener">{t.demo}</a>}
          </div>
        </article>
      </div>
      <a className="btn" href={LINKS.github} target="_blank" rel="noopener">{t.moreGh}</a>
    </>
  );
}
