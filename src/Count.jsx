import { useEffect, useRef, useState } from "react";
import { calm } from "./fx.js";
// Counts the number inside a phrase ("3,79 из 4") up from zero once it is on screen.
export default function Count({ text }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(text);
  useEffect(() => {
    const m = text.match(/\d+[.,]\d+/) || text.match(/\d+/);
    setShown(text);
    if (!m || calm()) return;
    const sep = m[0].includes(",") ? "," : ".", digits = (m[0].split(/[.,]/)[1] || "").length;
    const goal = parseFloat(m[0].replace(",", "."));
    let raf, start;
    const step = (now) => {
      start ??= now;
      const p = Math.min(1, (now - start) / 1600), v = (goal * (1 - (1 - p) ** 3)).toFixed(digits).replace(".", sep);
      setShown(text.slice(0, m.index) + v + text.slice(m.index + m[0].length));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); raf = requestAnimationFrame(step); } }, { threshold: 0.6 });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [text]);
  return <span ref={ref}>{shown}</span>;
}
