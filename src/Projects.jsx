import { PROJECTS, LINKS } from "./data.js";
import Demo from "./demos.jsx";

// On a wide screen the section is pinned and scrolling moves the projects sideways.
export default function Projects({ lang, t }) {
  return (
    <section id="quests" className="pin">
      <div className="view">
        <div className="head" data-reveal="title"><h2><span>{t.questsH}</span></h2><i aria-hidden="true" /></div>
        <div className="track">
          {PROJECTS.map((p, n) => {
            const [task, how, result] = p[lang];
            return (
              <article className="project" key={p.name} data-reveal="card">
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
