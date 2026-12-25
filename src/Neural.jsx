import { useEffect, useRef } from "react";
import { calm } from "./fx.js";
// A tiny neural net that sparks under the pointer and is gone in under a second.
const LIFE = 700;
export default function Neural() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, g = cv.getContext("2d"), host = cv.parentElement;
    let nodes = [], raf = 0, last = null;
    const size = () => { cv.width = host.clientWidth; cv.height = host.clientHeight; };
    const loop = (now) => {
      g.clearRect(0, 0, cv.width, cv.height);
      nodes = nodes.filter((n) => now - n.born < LIFE);
      nodes.forEach((n, i) => {
        const a = Math.max(0, 1 - (now - n.born) / LIFE);
        n.x += n.vx; n.y += n.vy;
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j], d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d > 110) continue;
          g.strokeStyle = `rgba(217,181,106,${a * (1 - d / 110)})`;
          g.beginPath(); g.moveTo(n.x, n.y); g.lineTo(m.x, m.y); g.stroke();
        }
        g.fillStyle = `rgba(255,226,160,${a})`;
        g.beginPath(); g.arc(n.x, n.y, 1 + 2.4 * a, 0, 7); g.fill();
      });
      raf = nodes.length ? requestAnimationFrame(loop) : 0;
    };
    const add = (e, count, speed) => {
      if (calm()) return;
      const r = host.getBoundingClientRect(), born = performance.now();
      for (let k = 0; k < count; k++) {
        const an = Math.random() * 7, v = Math.random() * speed;
        nodes.push({ x: e.clientX - r.left + Math.cos(an) * 24, y: e.clientY - r.top + Math.sin(an) * 24, vx: Math.cos(an) * v, vy: Math.sin(an) * v, born });
      }
      if (nodes.length > 90) nodes.splice(0, nodes.length - 90);
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const move = (e) => { if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 18) return; last = { x: e.clientX, y: e.clientY }; add(e, 2, 0.8); };
    const down = (e) => add(e, 26, 4);
    const ro = new ResizeObserver(size);
    size(); ro.observe(host);
    host.addEventListener("pointermove", move, { passive: true }); host.addEventListener("pointerdown", down, { passive: true });
    return () => { ro.disconnect(); cancelAnimationFrame(raf); host.removeEventListener("pointermove", move); host.removeEventListener("pointerdown", down); };
  }, []);
  return <canvas ref={ref} className="neural" aria-hidden="true" />;
}
