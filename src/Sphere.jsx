import { useEffect, useRef } from "react";
import { calm } from "./fx.js";
// The other tools on a slowly turning globe: drag to spin it.
export default function Sphere({ items }) {
  const ref = useRef(null);
  useEffect(() => {
    const box = ref.current, els = [...box.children];
    const pts = els.map((_, i) => {
      const y = 1 - ((i + 0.5) / els.length) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });
    let ry = 0, rx = -0.3, vy = 0.004, vx = 0, drag = null, seen = false, raf;
    const draw = () => {
      const R = Math.min(box.clientWidth * 0.4, box.clientHeight * 0.44);
      const [cy, sy, cx, sx] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx)];
      els.forEach((el, i) => {
        const [x, y, z] = pts[i];
        const X = x * cy + z * sy, Z = z * cy - x * sy, Y = y * cx - Z * sx, D = y * sx + Z * cx;
        const k = (D + 2.2) / 3.2;
        el.style.transform = `translate(-50%,-50%) translate(${X * R}px,${Y * R}px) scale(${0.5 + k * 0.62})`;
        el.style.opacity = 0.18 + k * 0.82;
        el.style.zIndex = Math.round(k * 100);
      });
    };
    const loop = () => {
      if (seen && !calm()) {
        if (!drag) { ry += vy; rx += vx; vy += (0.004 - vy) * 0.03; vx *= 0.94; }
        draw();
      }
      raf = requestAnimationFrame(loop);
    };
    const down = (e) => { drag = [e.clientX, e.clientY]; box.setPointerCapture(e.pointerId); };
    const move = (e) => {
      if (!drag) return;
      vy = (e.clientX - drag[0]) * 0.006; vx = -(e.clientY - drag[1]) * 0.006; ry += vy; rx += vx; drag = [e.clientX, e.clientY]; draw();
    };
    const up = () => (drag = null);
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    io.observe(box);
    const events = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]];
    events.forEach(([n, f]) => box.addEventListener(n, f));
    draw(); loop();
    return () => { cancelAnimationFrame(raf); io.disconnect(); events.forEach(([n, f]) => box.removeEventListener(n, f)); };
  }, [items]);
  return <ul className="sphere" ref={ref}>{items.map((s) => <li key={s}>{s}</li>)}</ul>;
}
