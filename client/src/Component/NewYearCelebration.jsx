import { useEffect, useRef, useState, useCallback } from 'react';
import { Sparkles, X } from 'lucide-react';

const PALETTE = [
  '#E8CFA0', // champagne gold
  '#D4AF37', // classic gold
  '#FFF1C9', // warm ivory sparkle
  '#8E7BFF', // VDM brand violet
  '#B4A7FF', // soft lavender
  '#F4F4F2', // pearl white
];

const STORAGE_KEY = 'vdm_ny_2027_dismissed';

function readDismissed() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export default function NewYearCelebration() {
  const canvasRef = useRef(null);
  const launcherRef = useRef(null);
  const [dismissed, setDismissed] = useState(readDismissed);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [bursting, setBursting] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const triggerCelebration = useCallback(() => {
    setBursting(true);
    window.setTimeout(() => setBursting(false), 700);
    if (launcherRef.current) {
      launcherRef.current();
    }
  }, []);

  useEffect(() => {
    const handleEvent = () => triggerCelebration();
    window.addEventListener('vdm:celebrate', handleEvent);
    return () => window.removeEventListener('vdm:celebrate', handleEvent);
  }, [triggerCelebration]);

  useEffect(() => {
    if (dismissed || reducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles = [];
    const flashes = [];
    const stardust = Array.from({ length: Math.min(28, Math.floor(width / 55)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.14,
      vy: 0.12 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() < 0.65 ? '#E8CFA0' : '#B4A7FF',
    }));

    const spawnBurst = (cx, cy, count = 42, power = 1) => {
      // Pick 2 harmonious colors per burst for a refined luxury feel
      const primary = PALETTE[Math.floor(Math.random() * 3)]; // gold / ivory
      const secondary = Math.random() < 0.55
        ? PALETTE[3 + Math.floor(Math.random() * 2)] // violet / lavender
        : PALETTE[5]; // pearl white

      flashes.push({ x: cx, y: cy, radius: 6, maxRadius: 72 * power, alpha: 0.42, color: primary });

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const speed = (1.1 + Math.random() * 3.1) * power;
        const color = Math.random() < 0.68 ? primary : secondary;
        particles.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 58 + Math.random() * 34,
          size: 1.0 + Math.random() * 1.6,
          color,
          twinkle: Math.random() < 0.35,
        });
      }
    };

    const launchVolley = () => {
      const spots = [
        [width * (0.18 + Math.random() * 0.14), height * (0.16 + Math.random() * 0.16)],
        [width * (0.5 + (Math.random() - 0.5) * 0.18), height * (0.14 + Math.random() * 0.16)],
        [width * (0.72 + Math.random() * 0.14), height * (0.18 + Math.random() * 0.18)],
      ];
      spots.forEach(([x, y], idx) => {
        const timer = window.setTimeout(() => {
          if (!document.hidden) {
            spawnBurst(x, y, idx === 1 ? 52 : 38, idx === 1 ? 1.15 : 0.95);
          }
        }, idx * 240);
        timers.push(timer);
      });
    };

    const timers = [];
    launcherRef.current = launchVolley;

    // Gentle opening salvo right after initial load
    timers.push(window.setTimeout(() => spawnBurst(width * 0.78, height * 0.22, 42, 1.0), 650));
    timers.push(window.setTimeout(() => spawnBurst(width * 0.22, height * 0.20, 36, 0.9), 1150));
    timers.push(window.setTimeout(() => spawnBurst(width * 0.52, height * 0.15, 48, 1.1), 1750));

    let nextAmbientAt = performance.now() + 4800;
    let rafId = 0;

    const frame = (now) => {
      rafId = window.requestAnimationFrame(frame);
      if (document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      // Ambient sparse champagne stardust
      for (let i = 0; i < stardust.length; i++) {
        const s = stardust[i];
        s.x += s.vx;
        s.y += s.vy;
        s.phase += 0.02;
        if (s.y > height + 8) {
          s.y = -8;
          s.x = Math.random() * width;
        }
        if (s.x < -8) s.x = width + 8;
        if (s.x > width + 8) s.x = -8;

        const alpha = 0.14 + (Math.sin(s.phase) * 0.5 + 0.5) * 0.26;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft radial burst core flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.radius += (f.maxRadius - f.radius) * 0.14;
        f.alpha *= 0.89;
        if (f.alpha < 0.01) {
          flashes.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        grad.addColorStop(0, f.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Firework sparks with fine willow trails
      ctx.lineCap = 'round';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;
        p.vx *= 0.968;
        p.vy *= 0.968;
        p.vy += 0.032; // soft gravity
        p.x += p.vx;
        p.y += p.vy;
        p.life += 1;

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        let alpha = Math.pow(1 - progress, 1.5);
        if (p.twinkle && p.life % 5 < 2) alpha *= 0.35;

        ctx.globalAlpha = alpha * 0.65;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      // Occasional subtle ambient burst high in the viewport
      if (now >= nextAmbientAt && particles.length < 90) {
        const x = width * (0.14 + Math.random() * 0.72);
        const y = height * (0.12 + Math.random() * 0.24);
        spawnBurst(x, y, 30 + Math.floor(Math.random() * 14), 0.85 + Math.random() * 0.22);
        nextAmbientAt = now + 4500 + Math.random() * 3000;
      }
    };

    rafId = window.requestAnimationFrame(frame);
    window.addEventListener('resize', resize);

    return () => {
      window.cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('resize', resize);
      launcherRef.current = null;
      ctx.clearRect(0, 0, width, height);
    };
  }, [dismissed, reducedMotion]);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore storage errors in restricted contexts
    }
  };

  if (dismissed) return null;

  return (
    <>
      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none"
        />
      )}

      {/* Subtle Floating New Year 2027 Control Pill */}
      <div
        role="region"
        aria-label="New Year 2027 celebration"
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center gap-2 rounded-full bg-[#0E0E13]/80 backdrop-blur-xl border border-[#D4AF37]/35 px-3.5 py-2 shadow-[0_14px_38px_rgba(0,0,0,0.6),0_0_24px_rgba(212,175,55,0.12)]"
      >
        <span className="flex items-center gap-1.5 text-[#E8CFA0]">
          <Sparkles
            className={`w-3.5 h-3.5 transition-transform duration-500 ${
              bursting ? 'scale-125 rotate-45 text-[#FFF1C9]' : ''
            }`}
            aria-hidden="true"
          />
          <span
            className="text-base italic leading-none tracking-tight text-[#F3DFB6]"
            style={{ fontFamily: 'var(--font-serif-accent)' }}
          >
            2027
          </span>
        </span>

        <span className="h-3.5 w-px bg-white/15" aria-hidden="true" />

        <button
          type="button"
          onClick={triggerCelebration}
          className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F4F4F2] hover:text-[#E8CFA0] transition-colors cursor-pointer px-1"
        >
          Celebrate
        </button>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Hide New Year celebration"
          className="ml-0.5 flex h-5 w-5 items-center justify-center rounded-full text-stone-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-3 h-3" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
