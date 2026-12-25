import { useEffect, useRef, useState } from "react";
import { T, LANGS, LINKS, MAIL, TG, PATH, ALSO } from "./data.js";
import Water from "./Water.jsx";
import Card from "./Card.jsx";
import Radar from "./Radar.jsx";
import Quests from "./Quests.jsx";
import Dialog from "./Dialog.jsx";

const load = () => { try { return JSON.parse(localStorage.getItem("pf5")) || {}; } catch { return {}; } };

export default function App() {
  const saved = load();
  const [lang, setLang] = useState(saved.lang || "ru");
  const [theme, setTheme] = useState(saved.theme || "dark");
  const [copied, setCopied] = useState(false);
  const bar = useRef(null);
  const t = T[lang];
  const tg = `https://t.me/${TG}?text=${encodeURIComponent(t.tgMsg)}`;

  useEffect(() => {
    document.documentElement.lang = lang === "kz" ? "kk" : lang;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("pf5", JSON.stringify({ lang, theme })); } catch {}
  }, [lang, theme]);

  useEffect(() => {
    const on = () => { bar.current.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; };
    addEventListener("scroll", on, { passive: true }); on();
    return () => removeEventListener("scroll", on);
  }, []);

  const go = (id) => document.getElementById(id).scrollIntoView({ behavior: "smooth" });
  const copy = () => navigator.clipboard?.writeText(MAIL).then(() => setCopied(true), () => {});

  return (
    <>
      <Water theme={theme} />
      <div className="progress" ref={bar} />
      <nav>
        <div className="seg menu">{[["stats", t.nStats], ["quests", t.nQuests], ["story", t.nStory], ["contact", t.nav]].map(([id, n]) => <button key={id} onClick={() => go(id)}>{n}</button>)}</div>
        <div className="seg">{LANGS.map(([k, n]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{n}</button>)}</div>
        <div className="seg">
          <button aria-pressed={theme === "light"} aria-label="light theme" onClick={() => setTheme("light")}>☀</button>
          <button aria-pressed={theme === "dark"} aria-label="dark theme" onClick={() => setTheme("dark")}>☾</button>
        </div>
      </nav>

      <main>
        <header className="hero">
          <div className="intro">
            <h1>
              {[t.first, t.last].map((word, w) => (
                <span key={w}>{[...word].map((c, k) => <b key={lang + k} style={{ "--k": k + w * 6 }}>{c}</b>)}</span>
              ))}
            </h1>
            <p className="klass">{t.klass}</p>
            <p>{t.lead}</p>
            <div className="xp"><div aria-hidden="true">{[0, 1, 2, 3].map((k) => <i key={k} className={k < 3 ? "full" : ""} style={{ "--k": k }} />)}</div><span>{t.level}</span></div>
            <div className="actions">
              <a className="btn main" href={tg} target="_blank" rel="noopener">{t.write}</a>
              <button className="btn" onClick={() => go("quests")}>{t.see}</button>
            </div>
            <p className="status"><i />{t.status}</p>
          </div>
          <Card t={t} />
        </header>

        <section id="stats" className="wrap">
          <h2>{t.statsH}</h2>
          <p className="note">{t.self}</p>
          <Radar lang={lang} t={t} />
          <h3>{t.inv}</h3>
          <p className="note">{t.invNote}</p>
          <ul className="inv">{ALSO.map((s) => <li key={s}>{s}</li>)}</ul>
          <p className="note">* {t.study}</p>
        </section>

        <section id="quests" className="wrap">
          <h2>{t.questsH}</h2>
          <Quests lang={lang} t={t} />
        </section>

        <section id="story" className="wrap">
          <h2>{t.storyH}</h2>
          <p className="about">{t.about}</p>
          <h3>{t.awards}</h3>
          <dl className="awards">{t.facts.map(([a, b]) => <div key={b}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
          <h3>{t.expH}</h3>
          <ol className="path">
            {PATH.map(([when, where, what]) => <li key={when}><time>{when}</time><strong>{where === "ENU" ? t.enu : where}</strong><p>{what[lang]}</p></li>)}
          </ol>
        </section>
      </main>

      <footer id="contact" className="wrap">
        <h2>{t.contactH}</h2>
        <p className="note">{t.contactP}</p>
        <Dialog t={t} href={tg} />
        <div className="actions">
          <button className="btn" onClick={copy}>{copied ? t.copied : t.copy}</button>
          <a className="btn" href={`mailto:${MAIL}`}>Email</a>
          <a className="btn" href={LINKS.linkedin} target="_blank" rel="noopener">LinkedIn</a>
          <a className="btn" href={LINKS.github} target="_blank" rel="noopener">GitHub</a>
        </div>
        <p className="mail">{MAIL}</p>
      </footer>
    </>
  );
}
