import { useEffect, useRef, useState } from "react";
import { T, LANGS, LINKS, MAIL, TG, PROJECTS, PATH, ALSO } from "./data.js";
import Water from "./Water.jsx";
import Photo from "./Photo.jsx";
import Radar from "./Radar.jsx";
import Demo from "./demos.jsx";

const load = () => { try { return JSON.parse(localStorage.getItem("pf4")) || {}; } catch { return {}; } };

export default function App() {
  const saved = load();
  const [lang, setLang] = useState(saved.lang || "ru");
  const [theme, setTheme] = useState(saved.theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));
  const [copied, setCopied] = useState(false);
  const bar = useRef(null);
  const t = T[lang], i = lang;
  const tg = `https://t.me/${TG}?text=${encodeURIComponent(t.tgMsg)}`;

  useEffect(() => {
    document.documentElement.lang = lang === "kz" ? "kk" : lang;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("pf4", JSON.stringify({ lang, theme })); } catch {}
  }, [lang, theme]);

  // scroll-driven values: progress bar, melting name, timeline fill, words lighting up, stacked projects
  useEffect(() => {
    let raf = 0;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const update = () => {
      raf = 0;
      const root = document.documentElement, vh = innerHeight;
      bar.current.style.transform = `scaleX(${scrollY / Math.max(1, root.scrollHeight - vh)})`;
      if (!calm) root.style.setProperty("--melt", Math.round(1979 + Math.min(1, scrollY / vh) * 61));
      const clamp = (v) => Math.max(0, Math.min(1, v));
      const about = document.querySelector(".lead-text");
      if (about) {
        const p = calm ? 1 : clamp((vh * 0.92 - about.getBoundingClientRect().top) / (about.offsetHeight + vh * 0.3));
        const words = about.children;
        for (let k = 0; k < words.length; k++) words[k].classList.toggle("lit", k < p * words.length);
      }
      const line = document.querySelector(".path");
      if (line) line.style.setProperty("--fill", clamp((vh * 0.75 - line.getBoundingClientRect().top) / line.offsetHeight));
      const cards = [...document.querySelectorAll(".card")];
      cards.forEach((c, k) => {
        const next = cards[k + 1];
        if (!next || calm) return;
        const cover = clamp(1 - (next.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.offsetHeight);
        c.style.setProperty("--cover", getComputedStyle(c).position === "sticky" ? cover : 0);
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", on); update();
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [lang]);

  const go = (id) => document.getElementById(id).scrollIntoView({ behavior: "smooth" });
  const copy = () => navigator.clipboard?.writeText(MAIL).then(() => setCopied(true), () => {});

  return (
    <>
      <Water theme={theme} />
      <div className="progress" ref={bar} />
      <nav>
        <div className="seg">{[["about", t.aboutH], ["skills", t.skillsH], ["projects", t.projH], ["contact", t.nav]].map(([id, n]) => <button key={id} onClick={() => go(id)}>{n}</button>)}</div>
        <div className="seg">{LANGS.map(([k, n]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{n}</button>)}</div>
        <div className="seg">
          <button aria-pressed={theme === "light"} aria-label="light theme" onClick={() => setTheme("light")}>☀</button>
          <button aria-pressed={theme === "dark"} aria-label="dark theme" onClick={() => setTheme("dark")}>☾</button>
        </div>
      </nav>

      <header className="hero">
        <h1 className="display">
          <span className="first">{[...t.first].map((c, k) => <b key={lang + k} style={{ "--k": k }}>{c}</b>)}</span>{" "}
          <span className="last">{[...t.last].map((c, k) => <b key={lang + k} style={{ "--k": k + 6 }}>{c}</b>)}</span>
        </h1>
        <Photo label={`${t.person} · ${t.first}`} alt={`${t.first} ${t.last}`} />
        <div className="intro">
          <p className="role">{t.role}</p>
          <p>{t.lead}</p>
          <p className="status"><i />{t.status}</p>
          <div className="actions">
            <a className="btn main" href={tg} target="_blank" rel="noopener">{t.write}</a>
            <button className="btn" onClick={() => go("projects")}>{t.see}</button>
          </div>
          <p className="hint">{t.lens}</p>
        </div>
      </header>

      <section id="about" className="wrap about">
        <h2 className="display">{t.aboutH}</h2>
        <p className="lead-text">{t.about.split(" ").map((w, k) => <span key={lang + k}>{w} </span>)}</p>
        <dl>{t.facts.map(([a, b]) => <div key={b}><dt className="display">{a}</dt><dd>{b}</dd></div>)}</dl>
      </section>

      <section id="skills" className="wrap">
        <h2 className="display">{t.skillsH}</h2>
        <p className="note">{t.skillsNote}</p>
        <Radar />
        <h3>{t.also}</h3>
        <ul className="also">{ALSO.map((s) => <li key={s}>{s}</li>)}</ul>
        <p className="hint">* {t.study}</p>
      </section>

      <section id="projects" className="wrap">
        <h2 className="display">{t.projH}</h2>
        <div className="stack">
          {PROJECTS.map((p, n) => (
            <article className="card" key={p.name} style={{ "--n": n }}>
              <div className="demo"><Demo kind={p.demo} lang={lang} t={t} /></div>
              <div className="text">
                <h3 className="display">{p.name}</h3>
                <p className="task">{p[i][0]}</p>
                <p>{p[i][1]}</p>
                <p className="result">{p[i][2]}</p>
                <div className="actions">
                  <a className="btn" href={p.url} target="_blank" rel="noopener">{t.code}</a>
                  {p.live && <a className="btn main" href={p.live} target="_blank" rel="noopener">{t.demo}</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
        <a className="btn" href={LINKS.github} target="_blank" rel="noopener">{t.moreGh}</a>
      </section>

      <section className="wrap">
        <h2 className="display">{t.expH}</h2>
        <ol className="path">
          {PATH.map(([when, where, what]) => <li key={when}><strong>{where === "ENU" ? t.enu : where}</strong><time>{when}</time><p>{what[i]}</p></li>)}
        </ol>
      </section>

      <footer id="contact">
        <div className="wrap">
          <h2 className="display">{t.contactH}</h2>
          <p>{t.contactP}</p>
          <a className="btn main big" href={tg} target="_blank" rel="noopener">@{TG}</a>
          <blockquote>{t.tgMsg}</blockquote>
          <div className="actions">
            <button className="btn" onClick={copy}>{copied ? t.copied : t.copy}</button>
            <a className="btn" href={`mailto:${MAIL}`}>Email</a>
            <a className="btn" href={LINKS.linkedin} target="_blank" rel="noopener">LinkedIn</a>
            <a className="btn" href={LINKS.github} target="_blank" rel="noopener">GitHub</a>
          </div>
          <p className="mail">{MAIL}</p>
        </div>
      </footer>
    </>
  );
}
