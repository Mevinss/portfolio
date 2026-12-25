import { useEffect, useRef, useState } from "react";
import { TG } from "./data.js";
import { calm } from "./fx.js";

// The message types itself once the window is on screen; the button opens Telegram with it prefilled.
export default function Dialog({ t, href }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  const [len, setLen] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen) return;
    if (calm()) { setLen(t.tgMsg.length); return; }
    setLen(0);
    const id = setInterval(() => setLen((l) => { if (l >= t.tgMsg.length) { clearInterval(id); return l; } return l + 1; }), 28);
    return () => clearInterval(id);
  }, [seen, t.tgMsg]);
  return (
    <div className="panel dialog" ref={ref} data-reveal="card">
      <header><i /><strong>@{TG}</strong><span>{t.draft}</span></header>
      <p className="bubble" aria-label={t.tgMsg}><span aria-hidden="true">{t.tgMsg.slice(0, len)}<em /></span></p>
      <a className="btn main big" href={href} target="_blank" rel="noopener">{t.send}</a>
    </div>
  );
}
