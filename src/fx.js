import { useEffect } from "react";

// Animations follow the system setting until the visitor chooses otherwise.
export const initialMotion = () => {
  try { const v = localStorage.getItem("pf-motion"); if (v) return v === "on"; } catch {}
  return !matchMedia("(prefers-reduced-motion: reduce)").matches;
};
export const calm = () => document.documentElement.dataset.motion === "off";
const clamp = (v) => Math.max(0, Math.min(1, v));

export function useFx(lang, motion, ring) {
  // cards and headings appear when they reach the screen
  useEffect(() => {
    const io = new IntersectionObserver((list) => list.forEach((e) => {
      if (e.isIntersecting) { e.target.setAttribute("data-in", ""); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [lang]);

  // everything driven by scrolling
  useEffect(() => {
    const root = document.documentElement;
    const wide = matchMedia("(min-width: 901px) and (min-height: 640px)");
    const pin = document.querySelector(".pin"), track = document.querySelector(".track");
    let raf = 0;
    const pinned = () => motion && wide.matches;
    const measure = () => {
      pin.classList.toggle("pinned", pinned());
      pin.style.height = pinned() ? track.scrollWidth - root.clientWidth + innerHeight + "px" : "";
      if (!pinned()) track.style.transform = "";
      update();
    };
    const update = () => {
      raf = 0;
      const vh = innerHeight;
      root.style.setProperty("--page", scrollY / Math.max(1, root.scrollHeight - vh));
      root.style.setProperty("--hero", motion ? clamp(scrollY / vh) : 0);
      root.style.setProperty("--run", motion ? scrollY : 0);
      if (pinned()) {
        const max = track.scrollWidth - root.clientWidth, p = clamp(-pin.getBoundingClientRect().top / Math.max(1, pin.offsetHeight - vh));
        track.style.transform = `translate3d(${-p * max}px,0,0)`;
        pin.style.setProperty("--p", p);
      }
      const about = document.querySelector(".about");
      const p = motion ? clamp((vh * 0.9 - about.getBoundingClientRect().top) / (about.offsetHeight + vh * 0.25)) : 1;
      [...about.children].forEach((w, k) => w.classList.toggle("lit", k < p * about.children.length));
      const path = document.querySelector(".path");
      path.style.setProperty("--fill", motion ? clamp((vh * 0.7 - path.getBoundingClientRect().top) / path.offsetHeight) : 1);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    // tabbing to an off-screen project scrolls the gallery to it
    const focus = (e) => {
      const card = e.target.closest(".project");
      if (!card || !pinned() || !e.target.matches(":focus-visible")) return;
      const max = track.scrollWidth - root.clientWidth, x = clamp((card.offsetLeft - 24) / max);
      scrollTo({ top: pin.offsetTop + x * (pin.offsetHeight - innerHeight) });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    addEventListener("scroll", on, { passive: true }); addEventListener("resize", measure); pin.addEventListener("focusin", focus);
    measure();
    return () => { ro.disconnect(); removeEventListener("scroll", on); removeEventListener("resize", measure); pin.removeEventListener("focusin", focus); cancelAnimationFrame(raf); };
  }, [lang, motion]);

  // pointer: trailing ring, magnetic buttons, tilting cards with a spotlight
  useEffect(() => {
    if (!motion || !matchMedia("(pointer: fine)").matches) return;
    const el = ring.current, root = document.documentElement;
    let x = -100, y = -100, cx = x, cy = y, raf = 0, held = null;
    const release = () => { if (held) ["--tx", "--ty", "--rx", "--ry"].forEach((p) => held.style.removeProperty(p)); held = null; };
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      root.style.setProperty("--mx", x / innerWidth - 0.5); root.style.setProperty("--my", y / innerHeight - 0.5);
      el.classList.toggle("over", !!e.target.closest("a,button,input,[role=button]"));
      const t = e.target.closest(".btn,[data-tilt]");
      if (t !== held) { release(); held = t; }
      if (!t) return;
      const r = t.getBoundingClientRect(), dx = (x - r.left) / r.width - 0.5, dy = (y - r.top) / r.height - 0.5;
      if (t.classList.contains("btn")) { t.style.setProperty("--tx", dx * 12 + "px"); t.style.setProperty("--ty", dy * 10 + "px"); return; }
      const k = Math.min(10, 2600 / r.width);
      t.style.setProperty("--ry", dx * k + "deg"); t.style.setProperty("--rx", -dy * k + "deg");
      t.style.setProperty("--px", (dx + 0.5) * 100 + "%"); t.style.setProperty("--py", (dy + 0.5) * 100 + "%");
    };
    const loop = () => { cx += (x - cx) * 0.18; cy += (y - cy) * 0.18; el.style.translate = `${cx}px ${cy}px`; raf = requestAnimationFrame(loop); };
    addEventListener("pointermove", move, { passive: true }); loop();
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); release(); root.style.removeProperty("--mx"); root.style.removeProperty("--my"); };
  }, [motion, ring]);
}
