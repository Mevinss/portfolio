import { useEffect, useRef, useState } from "react";
import { calm } from "./fx.js";
const ABC = "01<>/\\{}[]#*+=АӘБГҒДҚҢӨҰҮҺ";
// Text "decodes" from noise when it reaches the screen.
export default function Scramble({ text }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(text);
  useEffect(() => {
    setShown(text);
    let id;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || calm()) return;
      io.disconnect();
      let n = 0;
      const step = Math.max(0.5, text.length / 26);
      id = setInterval(() => {
        n += step;
        setShown([...text].map((c, k) => (k < n || c === " " ? c : ABC[(Math.random() * ABC.length) | 0])).join(""));
        if (n >= text.length) clearInterval(id);
      }, 32);
    }, { threshold: 0.5 });
    io.observe(ref.current);
    return () => { io.disconnect(); clearInterval(id); };
  }, [text]);
  return <span ref={ref} aria-label={text}>{shown}</span>;
}
