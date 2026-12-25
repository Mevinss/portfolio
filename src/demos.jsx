import { useEffect, useRef, useState } from "react";
function Compare({ a, b, cap, ratio }) {
  const [x, setX] = useState(50);
  return (
    <figure>
      <div className="cmp" style={{ "--r": ratio, "--x": x + "%" }}>
        <img src={`./img/${a}.webp`} alt="" /><img src={`./img/${b}.webp`} alt="" /><i />
        <input type="range" min="0" max="100" value={x} onChange={(e) => setX(+e.target.value)} aria-label={cap} />
      </div>
      <figcaption>{cap}</figcaption>
    </figure>
  );
}
const MODELS = ["Logistic Regression", "Random Forest", "Gradient Boosting", "XGBoost"];
const NOTES = {
  ru: ["Простая линейная модель: точка отсчёта.", "Много деревьев решают голосованием.", "Деревья по очереди исправляют ошибки.", "Быстрый бустинг с регуляризацией."],
  kz: ["Қарапайым сызықтық модель: бастапқы нүкте.", "Көп ағаш дауыс беріп шешеді.", "Ағаштар кезекпен қатені түзетеді.", "Регуляризациясы бар жылдам бустинг."],
  en: ["A simple linear model: the baseline.", "Many trees decide by voting.", "Trees fix each other's errors in turn.", "Fast boosting with regularisation."],
};
function Gogh({ lang, t }) {
  const [m, setM] = useState(-1);
  return (
    <figure className="pipe">
      <div className="models">{MODELS.map((n, k) => <button key={n} aria-pressed={m === k} onClick={() => setM(k)}>{n}</button>)}</div>
      <p aria-live="polite">{m < 0 ? t.tap : NOTES[lang][m]}</p>
    </figure>
  );
}
function Wave({ t }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf, amp = 0.3, ph = 0, mx = -999;
    const move = (e) => { const r = c.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * c.width; amp = 1; };
    c.addEventListener("pointermove", move); c.addEventListener("pointerdown", move);
    const loop = () => {
      if (c.width !== c.clientWidth) { c.width = c.clientWidth; c.height = c.clientHeight; }
      const mid = c.height / 2; g.clearRect(0, 0, c.width, c.height); g.fillStyle = "#ffb000";
      amp += (0.3 - amp) * 0.02; if (!calm) ph += 0.07;
      for (let x = 3; x < c.width; x += 9) {
        const near = Math.exp(-(((x - mx) / 46) ** 2));
        const k = 8 + Math.abs(Math.sin(x * 0.045 + ph) * Math.sin(x * 0.013 - ph * 0.7)) * mid * (0.6 + amp) + near * mid * amp;
        g.fillRect(x, mid - Math.min(k, c.height - 4) / 2, 5, Math.min(k, c.height - 4));
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); c.removeEventListener("pointermove", move); c.removeEventListener("pointerdown", move); };
  }, []);
  return <figure className="pipe"><canvas ref={ref} /><p>{t.wave}</p><div className="models">{["Whisper Base", "Whisper Medium", "Faster-Whisper Large-v3"].map((n) => <span key={n}>{n}</span>)}</div></figure>;
}
function Zoom({ t }) {
  const [o, setO] = useState(null);
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); setO(`${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`); };
  return (
    <figure>
      <div className="zoom" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setO(null)}>
        <img src="./img/wind.webp" alt="WindPilot" style={o ? { transform: "scale(2.2)", transformOrigin: o } : null} />
      </div>
      <figcaption>{t.zoom}</figcaption>
    </figure>
  );
}
function Carousel() {
  const ref = useRef(null);
  const go = (d) => ref.current.scrollBy({ left: d * ref.current.clientWidth });
  return (
    <figure>
      <div className="strip" ref={ref}>{[0, 1, 2, 3].map((k) => <img key={k} src={`./img/lg${k}.webp`} alt={`Logus ${k + 1}`} />)}</div>
      <div className="nav"><button onClick={() => go(-1)} aria-label="previous">←</button><button onClick={() => go(1)} aria-label="next">→</button></div>
    </figure>
  );
}
export default function Demo({ kind, lang, t }) {
  if (kind === "flood") return <Compare a="radar" b="mask" ratio="1" cap={t.drag} />;
  if (kind === "jibek") return <Compare a="jl" b="jd" ratio="1.8" cap={t.drag2} />;
  if (kind === "gogh") return <Gogh lang={lang} t={t} />;
  if (kind === "asr") return <Wave t={t} />;
  if (kind === "wind") return <Zoom t={t} />;
  return <Carousel />;
}
