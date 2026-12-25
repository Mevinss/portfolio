import { PROJECTS, LINKS } from "./data.js";
import Demo from "./demos.jsx";
import Scramble from "./Scramble.jsx";

const TONES = ["#2f8f78", "#c2893a", "#b4533f", "#5f7f3a", "#3a7f99", "#8a5a8f"];

// On a wide screen the section is pinned and scrolling moves the projects sideways.
export default function Projects({ lang, t }) {
  return (
    <section id="quests" className="pin">
      <div className="view">
        <div className="head" data-reveal="title"><h2><span><Scramble text={t.questsH} /></span></h2><i aria-hidden="true" /></div>
        <div className="track">
          {PROJECTS.map((p, n) => {
            const [task, how, result] = p[lang];
            return (
              <article className="project" key={p.name} data-reveal="card" style={{ "--tone": TONES[n] }}>
                <div className="demo"><Demo kind={p.demo} lang={lang} t={t} /></div>
                <div className="info">
                  <b aria-hidden="true">{n + 1} / {PROJECTS.length}</b>
                  <h3>{p.name}</h3>
                  <p className="task">{task}</p>
                  <p>{how}</p>
                  <p className="result">{result}</p>
                  <div className="actions">
                    <a className="btn" href={p.url} target="_blank" rel="noopener">{t.code}</a>
                    {p.live && <a className="btn main" href={p.live} target="_blank" rel="noopener">{t.demo}</a>}
                  </div>
                </div>
              </article>
            );
          })}
          <a className="project more" href={LINKS.github} target="_blank" rel="noopener">{t.moreGh}</a>
        </div>
      </div>
    </section>
  );
}
