import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { T, LANGS, LINKS, MAIL, TG, PATH, ALSO } from "./data.js";
import Water from "./Water.jsx";
import portrait from "./me.webp";
import Radar from "./Radar.jsx";
import Projects from "./Projects.jsx";
import Count from "./Count.jsx";
import { useFx, initialMotion } from "./fx.js";
import Dialog from "./Dialog.jsx";

const load = () => { try { return JSON.parse(localStorage.getItem("pf6")) || {}; } catch { return {}; } };

export default function App() {
  const saved = load();
  const [lang, setLang] = useState(saved.lang || "ru");
  const [theme, setTheme] = useState(saved.theme || "light");
  const [copied, setCopied] = useState(false);
  const [motion, setMotion] = useState(initialMotion);
  const [curtain, setCurtain] = useState(() => { try { return initialMotion() && !sessionStorage.getItem("pf-seen"); } catch { return false; } });
  const ring = useRef(null);
  const t = T[lang];
  const tg = `https://t.me/${TG}?text=${encodeURIComponent(t.tgMsg)}`;

  useEffect(() => {
    document.documentElement.lang = lang === "kz" ? "kk" : lang;
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("pf6", JSON.stringify({ lang, theme })); } catch {}
  }, [lang, theme]);

  useFx(lang, motion, ring);
  useEffect(() => { try { sessionStorage.setItem("pf-seen", "1"); } catch {} }, []);

  const toggleMotion = () => {
    const next = !motion;
    document.documentElement.dataset.motion = next ? "on" : "off";
    try { localStorage.setItem("pf-motion", next ? "on" : "off"); } catch {}
    setMotion(next);
  };
  // the new theme spreads out in a circle from the button
  const paint = (name, e) => {
    if (!motion || !document.startViewTransition) return setTheme(name);
    document.documentElement.style.setProperty("--cx", e.clientX + "px");
    document.documentElement.style.setProperty("--cy", e.clientY + "px");
    document.startViewTransition(() => { flushSync(() => setTheme(name)); document.documentElement.dataset.theme = name; });
  };

  const go = (id) => document.getElementById(id).scrollIntoView({ behavior: "smooth" });
  const copy = () => navigator.clipboard?.writeText(MAIL).then(() => setCopied(true), () => {});

  return (
    <>
      {curtain && <div className="curtain" aria-hidden="true" onAnimationEnd={(e) => e.animationName === "lift" && setCurtain(false)}><span>{t.first} {t.last}</span></div>}
      <div className="ring-cursor" ref={ring} aria-hidden="true" />
      <div className="progress" />
      {!motion && <button className="wake" onClick={toggleMotion}>✦ {t.motionOn}</button>}
      <nav>
        <div className="seg menu">{[["stats", t.nStats], ["quests", t.nQuests], ["story", t.nStory], ["contact", t.nav]].map(([id, n]) => <button key={id} onClick={() => go(id)}>{n}</button>)}</div>
        <div className="seg">{LANGS.map(([k, n]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{n}</button>)}</div>
        <div className="seg">
          <button aria-pressed={theme === "light"} aria-label="light theme" onClick={(e) => paint("light", e)}>☀</button>
          <button aria-pressed={theme === "dark"} aria-label="dark theme" onClick={(e) => paint("dark", e)}>☾</button>
          <button aria-pressed={motion} aria-label={t.motionL} title={t.motionL} onClick={toggleMotion}>✦</button>
        </div>
      </nav>

      <main>
        <header className={"hero" + (curtain ? " late" : "")}>
          <div className="intro">
            <h1>
              {[t.first, t.last].map((word, w) => (
                <span key={w}>{[...word].map((c, k) => <b key={lang + k} style={{ "--k": k + w * 6 }}>{c}</b>)}</span>
              ))}
            </h1>
            <p className="role">{t.role}</p>
            <p className="lead">{t.lead}</p>
            <div className="actions">
              <a className="btn main" href={tg} target="_blank" rel="noopener">{t.write}</a>
              <button className="btn" onClick={() => go("quests")}>{t.see}</button>
            </div>
            <p className="status"><i />{t.status}</p>
          </div>
          <div className="shot">
            <img src={portrait} alt={`${t.first} ${t.last}`} />
            {t.facts.slice(0, 3).map(([a, b], k) => <div className="float" key={b} style={{ "--k": k }}><strong>{a}</strong><span>{b}</span></div>)}
          </div>
          <Water theme={theme} />
        </header>

        <div className="marquee" aria-hidden="true">
          {[0, 1].map((row) => (
            <div key={row}>{[0, 1, 2].map((n) => ["Python", "Computer Vision", "PyTorch", "OpenCV", "Machine Learning", "FastAPI", "SQL", "Whisper"].map((w) => <span key={n + w}>{w}</span>))}</div>
          ))}
        </div>

        <section id="stats" className="wrap">
          <h2 data-reveal="title"><span>{t.statsH}</span></h2>
          <p className="note">{t.self}</p>
          <Radar lang={lang} t={t} motion={motion} />
          <h3>{t.inv}</h3>
          <ul className="inv" data-reveal="chips">{ALSO.map((s, k) => <li key={s} style={{ "--k": k }}>{s}</li>)}</ul>
          <p className="note">* {t.study}</p>
        </section>

        <Projects lang={lang} t={t} />

        <section id="story" className="wrap">
          <h2 data-reveal="title"><span>{t.storyH}</span></h2>
          <p className="about">{t.about.split(" ").map((w, k) => <span key={lang + k}>{w} </span>)}</p>
          <h3>{t.awards}</h3>
          <dl className="awards">{t.facts.map(([a, b], k) => <div key={b} data-reveal="flip" data-tilt style={{ "--k": k }}><dt><Count text={a} /></dt><dd>{b}</dd></div>)}</dl>
          <h3>{t.expH}</h3>
          <ol className="path">
            {PATH.map(([when, where, what]) => <li key={when} data-reveal="side"><time>{when}</time><strong>{where === "ENU" ? t.enu : where}</strong><p>{what[lang]}</p></li>)}
          </ol>
        </section>
      </main>

      <footer id="contact" className="wrap">
        <h2 data-reveal="title"><span>{t.contactH}</span></h2>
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
