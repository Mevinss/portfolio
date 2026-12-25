import { useEffect, useRef } from "react";
// Water over the whole page: a height-field wave simulation that answers mouse and touch.
export default function Water({ theme }) {
  const ref = useRef(null), th = useRef(theme);
  th.current = theme;
  useEffect(() => {
    const cv = ref.current, cx = cv.getContext("2d");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, a, b, img, raf = 0, idle = 0, last = null;
    const loop = () => {
      const d = img.data, dark = th.current === "dark";
      let peak = 0;
      for (let y = 1; y < h - 1; y++) for (let i = y * w + 1, e = i + w - 2; i < e; i++) {
        const v = ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) / 2 - b[i]) * 0.972;
        b[i] = v;
        if (v > peak || -v > peak) peak = Math.abs(v);
      }
      [a, b] = [b, a];
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x, q = i * 4;
        const lit = (a[i - 1] - a[i + 1] + a[i - w] - a[i + w]) * 3.2;
        const up = lit > 0; // crests are cyan, troughs pink
        d[q] = up ? (dark ? 110 : 0) : (dark ? 255 : 214);
        d[q + 1] = up ? (dark ? 224 : 132) : (dark ? 122 : 36);
        d[q + 2] = up ? 255 : (dark ? 196 : 130);
        d[q + 3] = Math.min(150, Math.abs(lit) * 2.6);
      }
      cx.putImageData(img, 0, 0);
      idle = peak < 0.4 ? idle + 1 : 0;
      raf = idle < 30 ? requestAnimationFrame(loop) : 0; // sleep when the water is still
    };
    const size = () => {
      const s = Math.max(3.2, innerWidth / 380);
      w = cv.width = Math.ceil(innerWidth / s); h = cv.height = Math.ceil(innerHeight / s);
      a = new Float32Array(w * h); b = new Float32Array(w * h); img = cx.createImageData(w, h);
    };
    const drop = (px, py, f, r = 3) => {
      const x = (px / innerWidth * w) | 0, y = (py / innerHeight * h) | 0;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const X = x + i, Y = y + j, k = (i * i + j * j) / (r * r + 1);
        if (k < 1 && X > 0 && Y > 0 && X < w - 1 && Y < h - 1) a[Y * w + X] += f * (1 - k);
      }
      idle = 0; if (!raf) raf = requestAnimationFrame(loop);
    };
    const strength = calm ? 0.5 : 1;
    const move = (e) => {
      const dist = last ? Math.hypot(e.clientX - last.clientX, e.clientY - last.clientY) : 0;
      // fill the gap between two events so a fast mouse leaves a wake, not separate rings
      const steps = dist && dist < 400 ? Math.ceil(dist / 14) : 1;
      for (let k = 1; k <= steps; k++) {
        const f = k / steps, from = last || e;
        drop(from.clientX + (e.clientX - from.clientX) * f, from.clientY + (e.clientY - from.clientY) * f, 16 * strength);
      }
      last = e;
    };
    const down = (e) => { last = null; drop(e.clientX, e.clientY, 220 * strength, 4); };
    const touch = (e) => { const t = e.touches[0]; if (t) move(t); }; // pointermove stops once a finger scrolls
    const events = [["resize", size], ["pointermove", move], ["pointerdown", down], ["touchmove", touch]];
    size();
    events.forEach(([n, f]) => addEventListener(n, f, { passive: true }));
    const hello = setTimeout(() => !calm && drop(innerWidth * 0.7, innerHeight * 0.45, 320, 5), 700);
    return () => { clearTimeout(hello); cancelAnimationFrame(raf); events.forEach(([n, f]) => removeEventListener(n, f)); };
  }, []);
  return <canvas ref={ref} className="water" aria-hidden="true" />;
}
