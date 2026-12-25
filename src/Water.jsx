import { useEffect, useRef } from "react";
// Full-page water: a height-field wave simulation that reacts to pointer and touch.
export default function Water({ theme }) {
  const ref = useRef(null), th = useRef(theme), repaint = useRef(() => {});
  th.current = theme;
  useEffect(() => repaint.current(), [theme]);
  useEffect(() => {
    const cv = ref.current, cx = cv.getContext("2d");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, a, b, img, raf, tick = 0, last = null;
    const paint = () => {
      const d = img.data, dark = th.current === "dark";
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x, q = i * 4;
        const s = a[i - 1] - a[i + 1] + a[i - w] - a[i + w];
        const lit = Math.max(-90, Math.min(130, s * 3.4));
        // transparent where calm; violet troughs and amber or white crests where disturbed
        const up = lit > 0;
        d[q] = up ? 255 : dark ? 120 : 99;
        d[q + 1] = up ? (dark ? 194 : 176) : dark ? 80 : 32;
        d[q + 2] = up ? (dark ? 61 : 0) : dark ? 255 : 238;
        d[q + 3] = Math.min(190, Math.abs(lit) * (up ? 2 : 2.8));
      }
      cx.putImageData(img, 0, 0);
    };
    repaint.current = paint;
    const size = () => {
      const s = Math.max(3.2, innerWidth / 360);
      w = cv.width = Math.ceil(innerWidth / s); h = cv.height = Math.ceil(innerHeight / s);
      a = new Float32Array(w * h); b = new Float32Array(w * h); img = cx.createImageData(w, h);
    };
    const drop = (px, py, f, r = 3) => {
      const x = (px / innerWidth * w) | 0, y = (py / innerHeight * h) | 0;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const X = x + i, Y = y + j, k = (i * i + j * j) / (r * r + 1);
        if (k < 1 && X > 0 && Y > 0 && X < w - 1 && Y < h - 1) a[Y * w + X] += f * (1 - k);
      }
    };
    const loop = () => {
      if (++tick % 90 === 1) drop(Math.random() * innerWidth, Math.random() * innerHeight, 40);
      for (let y = 1; y < h - 1; y++) for (let i = y * w + 1, e = i + w - 2; i < e; i++)
        b[i] = ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) / 2 - b[i]) * 0.975;
      [a, b] = [b, a];
      paint();
      raf = requestAnimationFrame(loop);
    };
    const move = (e) => {
      const p = { x: e.clientX, y: e.clientY };
      const dist = last ? Math.hypot(p.x - last.x, p.y - last.y) : 0;
      drop(p.x, p.y, Math.min(24, 6 + dist * 0.3)); last = p;
    };
    const down = (e) => drop(e.clientX, e.clientY, 160, 4);
    const touch = (e) => { const t = e.touches[0]; if (t) move(t); };
    size(); addEventListener("resize", size);
    if (!calm) {
      addEventListener("pointermove", move, { passive: true });
      addEventListener("pointerdown", down, { passive: true });
      addEventListener("touchmove", touch, { passive: true });
      loop();
    }
    return () => {
      cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down); removeEventListener("touchmove", touch);
    };
  }, []);
  return <canvas ref={ref} className="water" aria-hidden="true" />;
}
