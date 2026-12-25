import { useEffect, useRef } from "react";
import portrait from "./me.webp?inline";
// The cut-out portrait. Under the pointer it turns into its "segmentation mask", and ripples like water.
export default function Photo({ label, alt }) {
  const ref = useRef(null), box = useRef(null);
  useEffect(() => {
    const cv = ref.current, cx = cv.getContext("2d", { willReadFrequently: true });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W, H, src, out, u, z, raf, energy = 0, lens = { x: -999, y: -999, r: 0, t: 0 }, dead = false;
    const im = new Image();
    const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const splash = (x, y, f) => {
      x |= 0; y |= 0;
      for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
        const X = x + i, Y = y + j, r = i * i + j * j;
        if (r < 36 && X > 0 && Y > 0 && X < W - 1 && Y < H - 1) u[Y * W + X] += f * (1 - r / 36);
      }
      energy = 220;
    };
    const draw = () => {
      lens.r += (lens.t - lens.r) * 0.12;
      if (energy > 0) {
        energy--;
        for (let y = 1; y < H - 1; y++) for (let i = y * W + 1, e = i + W - 2; i < e; i++)
          z[i] = ((u[i - 1] + u[i + 1] + u[i - W] + u[i + W]) / 2 - z[i]) * 0.965;
        [u, z] = [z, u];
      }
      const s = src.data, o = out.data, R = lens.r, R2 = R * R;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, q = i * 4;
        let X = x, Y = y, light = 0;
        if (energy > 0 && x && y && x < W - 1 && y < H - 1) {
          const dx = u[i - 1] - u[i + 1], dy = u[i - W] - u[i + W];
          X = Math.max(0, Math.min(W - 1, (x + dx * 0.4) | 0)); Y = Math.max(0, Math.min(H - 1, (y + dy * 0.4) | 0)); light = dx;
        }
        const p = (Y * W + X) * 4, al = s[p + 3];
        let r = s[p] + light, g = s[p + 1] + light, bl = s[p + 2] + light;
        const d2 = (x - lens.x) ** 2 + (y - lens.y) ** 2;
        if (d2 < R2 && al > 20) {
          const stripe = ((x + y) % 14) < 2 ? 40 : 0;
          r = 255 - stripe; g = 176 - stripe; bl = (s[p] + s[p + 1] + s[p + 2]) / 9;
          const shade = 0.55 + (s[p] + s[p + 1] + s[p + 2]) / 1700; r *= shade; g *= shade;
        }
        o[q] = r; o[q + 1] = g; o[q + 2] = bl; o[q + 3] = al;
      }
      cx.putImageData(out, 0, 0);
      if (R > 2) { cx.strokeStyle = "#ffb000"; cx.lineWidth = 2; cx.beginPath(); cx.arc(lens.x, lens.y, R, 0, 7); cx.stroke(); }
    };
    let idle = true;
    const loop = () => { if (energy > 0 || Math.abs(lens.t - lens.r) > 0.3 || idle) { draw(); idle = false; } raf = requestAnimationFrame(loop); };
    const move = (e) => { const [x, y] = at(e); lens.x = x; lens.y = y; lens.t = W * 0.22; idle = true; box.current.classList.add("on"); if (!calm) splash(x, y, 8); };
    const down = (e) => { move(e); if (!calm) splash(...at(e), 90); };
    const leave = () => { lens.t = 0; box.current.classList.remove("on"); };
    im.onload = () => {
      if (dead) return;
      W = cv.width = 440; H = cv.height = Math.round(440 * im.height / im.width);
      cx.drawImage(im, 0, 0, W, H); src = cx.getImageData(0, 0, W, H); out = cx.createImageData(W, H);
      u = new Float32Array(W * H); z = new Float32Array(W * H);
      cv.addEventListener("pointermove", move); cv.addEventListener("pointerdown", down); cv.addEventListener("pointerleave", leave);
      loop();
    };
    im.src = portrait;
    return () => { dead = true; cancelAnimationFrame(raf); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div className="portrait" ref={box}>
      <canvas ref={ref} role="img" aria-label={alt} />
      <span className="bbox" aria-hidden="true"><b>{label}</b></span>
    </div>
  );
}
