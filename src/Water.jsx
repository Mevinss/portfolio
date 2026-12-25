import { useEffect, useRef } from "react";
// Quiet water over the first screen only: a height-field wave simulation that answers mouse and touch.
export default function Water({ theme }) {
  const ref = useRef(null), th = useRef(theme);
  th.current = theme;
  useEffect(() => {
    const cv = ref.current, cx = cv.getContext("2d"), host = cv.parentElement;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, a, b, img, box, raf = 0, idle = 0, last = null;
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
        const up = lit > 0; // pale crests, slate troughs
        d[q] = up ? (dark ? 196 : 255) : (dark ? 70 : 61);
        d[q + 1] = up ? (dark ? 212 : 255) : (dark ? 96 : 83);
        d[q + 2] = up ? (dark ? 240 : 255) : (dark ? 140 : 115);
        d[q + 3] = Math.min(90, Math.abs(lit) * 2.6);
      }
      cx.putImageData(img, 0, 0);
      idle = peak < 0.4 ? idle + 1 : 0;
      raf = idle < 30 ? requestAnimationFrame(loop) : 0; // sleep when the water is still
    };
    const size = () => {
      box = { w: host.clientWidth, h: host.clientHeight };
      const k = Math.max(3.2, box.w / 380);
      w = cv.width = Math.ceil(box.w / k); h = cv.height = Math.ceil(box.h / k);
      a = new Float32Array(w * h); b = new Float32Array(w * h); img = cx.createImageData(w, h);
    };
    const drop = (e, f) => {
      const r = host.getBoundingClientRect();
      const x = ((e.clientX - r.left) / box.w * w) | 0, y = ((e.clientY - r.top) / box.h * h) | 0, n = 3;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
        const X = x + i, Y = y + j, k = (i * i + j * j) / (n * n + 1);
        if (k < 1 && X > 0 && Y > 0 && X < w - 1 && Y < h - 1) a[Y * w + X] += f * (1 - k);
      }
      idle = 0; if (!raf) raf = requestAnimationFrame(loop);
    };
    const strength = calm ? 0.5 : 1;
    // one soft ripple every 60px of travel, not a continuous stream
    const move = (e) => {
      if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 60) return;
      last = { x: e.clientX, y: e.clientY }; drop(e, 36 * strength);
    };
    const down = (e) => drop(e, 90 * strength);
    const touch = (e) => { const t = e.touches[0]; if (t) move(t); }; // pointermove stops once a finger scrolls
    const events = [["pointermove", move], ["pointerdown", down], ["touchmove", touch]];
    const ro = new ResizeObserver(size);
    size(); ro.observe(host);
    events.forEach(([n, f]) => host.addEventListener(n, f, { passive: true }));
    return () => { ro.disconnect(); cancelAnimationFrame(raf); events.forEach(([n, f]) => host.removeEventListener(n, f)); };
  }, []);
  return <canvas ref={ref} className="water" aria-hidden="true" />;
}
