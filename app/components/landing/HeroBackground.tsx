"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import s from "@/app/landing.module.css";

const TAU = Math.PI * 2;
const LOOP_MS = 20000;

// Periodic in both space and time, so the background repeats without a visible cut.
function market(u: number) {
  return (
    0.46 * Math.sin(TAU * u) +
    0.23 * Math.sin(TAU * (u * 2 + 0.18)) +
    0.16 * Math.sin(TAU * (u * 5 + 0.4)) +
    0.09 * Math.sin(TAU * (u * 9 + 0.1)) +
    0.05 * Math.sin(TAU * (u * 17 + 0.7)) +
    0.025 * Math.sin(TAU * (u * 31))
  );
}

const particles = Array.from({ length: 65 }, (_, i) => {
  const a = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  const b = Math.sin(i * 269.5 + 183.3) * 24634.6345;
  return { x: a - Math.floor(a), y: b - Math.floor(b), size: 0.5 + (i % 4) * 0.3, phase: i * 0.618 };
});

export function HeroBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const pausedRef = useRef(false);
  const syncRef = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    syncRef.current();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 1;
    let height = 1;
    let frame = 0;
    let visible = true;
    let elapsed = 0;
    let last = 0;

    function draw() {
      if (!ctx) return;
      const t = (elapsed % LOOP_MS) / LOOP_MS;
      const w = width;
      const h = height;
      const mobile = w < 768;

      ctx.fillStyle = "#030807";
      ctx.fillRect(0, 0, w, h);

      const glow = (x: number, y: number, r: number, color: string) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, "rgba(3,8,7,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      };
      glow(w * (0.5 + 0.12 * Math.sin(TAU * t)), h * 0.48, Math.max(w, h) * 0.55, "rgba(9,105,88,0.38)");
      glow(w * (0.88 - 0.06 * Math.cos(TAU * t)), h * 0.22, Math.max(w, h) * 0.4, "rgba(24,65,120,0.30)");
      glow(w * 0.08, h * (0.65 + 0.05 * Math.sin(TAU * t)), Math.max(w, h) * 0.35, "rgba(12,130,105,0.20)");

      // Faint chart grid.
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(130,220,195,0.055)";
      ctx.beginPath();
      const grid = mobile ? 48 : 80;
      for (let x = (w / 2) % grid; x < w; x += grid) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += grid) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Perspective floor beneath the market lines.
      const horizon = h * 0.48;
      ctx.strokeStyle = "rgba(80,210,175,0.10)";
      ctx.beginPath();
      for (let i = -12; i <= 12; i++) {
        ctx.moveTo(w / 2 + i * w * 0.025, horizon);
        ctx.lineTo(w / 2 + i * w * 0.16, h);
      }
      for (let i = 0; i < 12; i++) {
        const p = (i / 12 + t) % 1;
        const y = horizon + (h - horizon) * p * p;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      const point = (x: number, layer = 0) => {
        const u = x / w;
        const phase = u * (mobile ? 0.85 : 1) + t;
        const trend = mobile ? 0.78 - u * 0.08 : 0.66 - 0.34 * Math.pow(Math.abs(u * 2 - 1), 1.6) - u * 0.06;
        return h * trend - market(phase + layer * 0.025) * h * (mobile ? 0.09 : 0.12) + layer * h * 0.009;
      };

      // Candlesticks follow the same moving market series.
      const count = mobile ? 22 : 52;
      const spacing = w / count;
      const cycles = mobile ? 0.85 : 1;
      const steps = Math.round(count / cycles);
      const step = w / (steps * cycles);
      const offset = ((t * steps) % 1) * step;
      for (let i = -2; i <= count + 2; i++) {
        const x = i * step - offset;
        const index = ((i + Math.floor(t * steps)) % steps + steps) % steps;
        const u = index / steps;
        const open = market(u);
        const close = market(u + 1 / steps);
        const ratio = x / w;
        const trend = mobile ? 0.78 - ratio * 0.08 : 0.66 - 0.34 * Math.pow(Math.abs(ratio * 2 - 1), 1.6) - ratio * 0.06;
        const amp = h * (mobile ? 0.09 : 0.12);
        const y1 = h * trend - open * amp;
        const y2 = h * trend - close * amp;
        const up = close >= open;
        const wick = (8 + ((index * 7) % 13)) * (mobile ? 0.65 : 1);
        ctx.strokeStyle = up ? "rgba(83,224,177,0.48)" : "rgba(235,126,137,0.42)";
        ctx.fillStyle = up ? "rgba(83,224,177,0.32)" : "rgba(235,126,137,0.30)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, Math.min(y1, y2) - wick);
        ctx.lineTo(x, Math.max(y1, y2) + wick);
        ctx.stroke();
        const bw = Math.max(3, Math.min(13, spacing * 0.38));
        ctx.fillRect(x - bw / 2, Math.min(y1, y2), bw, Math.max(2, Math.abs(y2 - y1)));
      }

      // Layered ribbons give the chart depth.
      for (let layer = 12; layer >= 1; layer--) {
        ctx.beginPath();
        for (let x = -10; x <= w + 10; x += 8) {
          const y = point(x, layer) + Math.sin((x / w) * Math.PI) * layer * 3;
          if (x === -10) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(65,205,175,${0.19 - layer * 0.012})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const trace = () => {
        ctx.beginPath();
        for (let x = -10; x <= w + 10; x += 6) {
          const y = point(x);
          if (x === -10) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      };

      trace();
      ctx.lineTo(w + 10, h);
      ctx.lineTo(-10, h);
      ctx.closePath();
      const area = ctx.createLinearGradient(0, h * 0.3, 0, h * 0.95);
      area.addColorStop(0, "rgba(55,220,170,0.16)");
      area.addColorStop(1, "rgba(55,220,170,0)");
      ctx.fillStyle = area;
      ctx.fill();

      const line = ctx.createLinearGradient(0, 0, w, 0);
      line.addColorStop(0, "rgba(55,190,190,0.35)");
      line.addColorStop(0.25, "rgba(83,230,185,0.95)");
      line.addColorStop(0.7, "rgba(130,255,211,1)");
      line.addColorStop(1, "rgba(80,190,255,0.8)");

      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const [lw, alpha] of [[22, 0.035], [12, 0.07], [6, 0.13], [2.2, 1]]) {
        trace();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = line;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // A bright pulse travels along the chart.
      const pulseX = w * ((t * 2) % 1);
      const pulseY = point(pulseX);
      const fade = Math.sin(Math.PI * ((t * 2) % 1));
      const pulse = ctx.createRadialGradient(pulseX, pulseY, 0, pulseX, pulseY, 65);
      pulse.addColorStop(0, `rgba(180,255,225,${0.65 * fade})`);
      pulse.addColorStop(0.12, `rgba(100,240,190,${0.3 * fade})`);
      pulse.addColorStop(1, "rgba(100,240,190,0)");
      ctx.fillStyle = pulse;
      ctx.fillRect(pulseX - 65, pulseY - 65, 130, 130);

      for (const p of particles) {
        const y = ((p.y - t + 1) % 1) * h;
        const x = p.x * w + Math.sin(TAU * (t + p.phase)) * 8;
        const alpha = 0.15 + 0.4 * (0.5 + 0.5 * Math.sin(TAU * (t + p.phase)));
        ctx.fillStyle = `rgba(160,255,220,${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, TAU);
        ctx.fill();
      }
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }

    function tick(now: number) {
      frame = 0;
      if (!last || now - last >= 1000 / 30) {
        if (last) elapsed += Math.min(now - last, 100);
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      stop();
      setReduced(motion.matches);
      if (visible && !document.hidden && !pausedRef.current && !motion.matches) {
        frame = requestAnimationFrame(tick);
      } else {
        draw();
      }
    }

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    syncRef.current = sync;
    resize();
    sync();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      syncRef.current = () => {};
    };
  }, []);

  return (
    <>
      <div className={s.heroBackground} aria-hidden>
        <canvas ref={canvasRef} className={s.heroCanvas} />
        <div className={s.heroShade} />
      </div>
      <button
        type="button"
        className={s.motionToggle}
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play background animation" : "Pause background animation"}
        disabled={reduced}
      >
        {paused || reduced ? <Play size={13} aria-hidden /> : <Pause size={13} aria-hidden />}
      </button>
    </>
  );
}
