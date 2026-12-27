import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SITE_ASSETS } from '../data/salonData';
import {
  BotanicalCollageOverlay,
  CalligraphyOverlay,
  PinkFloralLaceEdge,
  PinkLinenSwatch,
  PressedFlowerSprig,
  RuffleLaceTrim,
  SatinBowBadge,
  WaxSeal,
} from './Ornaments';

interface OpeningScreenProps {
  onEnter: () => void;
}

type RitualStage = 'ready' | 'lit' | 'burning';

interface SparkParticle {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
}

interface SmokeWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  age: number;
  maxAge: number;
  phase: number;
}

interface EmberMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  hot: boolean;
}

interface Harmonic {
  freq: number;
  amp: number;
  phase: number;
  speed: number;
}

const FIRE_CANVAS_PAD = 72; // extra margin around the letter so smoke & embers never clip at edges
const STRIKE_REQUIRED_PX = 210; // default desktop threshold (auto-scaled down on narrow mobile striker strips)

function createBurnHarmonics(): Harmonic[] {
  return [
    { freq: 2, amp: 0.085, phase: Math.random() * Math.PI * 2, speed: 0.55 },
    { freq: 3, amp: 0.065, phase: Math.random() * Math.PI * 2, speed: -0.85 },
    { freq: 5, amp: 0.05, phase: Math.random() * Math.PI * 2, speed: 1.3 },
    { freq: 8, amp: 0.036, phase: Math.random() * Math.PI * 2, speed: -1.9 },
    { freq: 13, amp: 0.024, phase: Math.random() * Math.PI * 2, speed: 2.5 },
    { freq: 21, amp: 0.014, phase: Math.random() * Math.PI * 2, speed: -3.1 },
    { freq: 34, amp: 0.008, phase: Math.random() * Math.PI * 2, speed: 3.8 },
  ];
}

function evalBurnRadius(
  theta: number,
  baseRadius: number,
  harmonics: Harmonic[],
  timeSec: number
): number {
  let mod = 1;
  for (let i = 0; i < harmonics.length; i++) {
    const h = harmonics[i];
    mod += h.amp * Math.sin(h.freq * theta + h.phase + timeSec * h.speed);
  }
  const upwardDraft = 1 + 0.22 * Math.max(0, -Math.sin(theta));
  return Math.max(0, baseRadius * mod * upwardDraft);
}

function drawOrganicScorchBlotch(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  baseR: number,
  intensity: number
) {
  const lobes = 16;
  const pts: { x: number; y: number }[] = [];
  const rot = Math.random() * Math.PI * 2;

  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const jitter =
      0.72 +
      0.22 * Math.sin(a * 3 + rot) +
      0.14 * Math.cos(a * 5 - rot * 1.7) +
      (Math.random() - 0.5) * 0.22;
    const r = baseR * jitter;
    pts.push({
      x: cx + Math.cos(a) * r,
      y: cy + Math.sin(a) * r * (0.85 + Math.random() * 0.25),
    });
  }

  const traceSmooth = (scale: number, offsetX = 0, offsetY = 0) => {
    ctx.beginPath();
    const scaled = pts.map((p) => ({
      x: cx + (p.x - cx) * scale + offsetX,
      y: cy + (p.y - cy) * scale + offsetY,
    }));
    const firstMidX = (scaled[scaled.length - 1].x + scaled[0].x) / 2;
    const firstMidY = (scaled[scaled.length - 1].y + scaled[0].y) / 2;
    ctx.moveTo(firstMidX, firstMidY);
    for (let i = 0; i < scaled.length; i++) {
      const curr = scaled[i];
      const next = scaled[(i + 1) % scaled.length];
      ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) / 2, (curr.y + next.y) / 2);
    }
    ctx.closePath();
  };

  const haloGrad = ctx.createRadialGradient(cx, cy, baseR * 0.1, cx, cy, baseR * 1.55);
  haloGrad.addColorStop(0, `rgba(148, 86, 38, ${0.11 + intensity * 0.12})`);
  haloGrad.addColorStop(0.55, `rgba(176, 114, 58, ${0.06 + intensity * 0.08})`);
  haloGrad.addColorStop(1, 'rgba(176, 114, 58, 0)');
  ctx.fillStyle = haloGrad;
  traceSmooth(1.45);
  ctx.fill();

  if (intensity > 0.15) {
    traceSmooth(0.82, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.5);
    ctx.fillStyle = `rgba(92, 46, 20, ${Math.min(0.24, intensity * 0.22)})`;
    ctx.fill();
  }

  if (intensity > 0.45) {
    traceSmooth(0.42);
    ctx.fillStyle = `rgba(38, 22, 18, ${Math.min(0.48, (intensity - 0.4) * 0.55)})`;
    ctx.fill();
  }
}

export function OpeningScreen({ onEnter }: OpeningScreenProps) {
  const [stage, setStage] = useState<RitualStage>('ready');

  const [isAgeConfirmed, setIsAgeConfirmed] = useState(false);
  const [isGrabbed, setIsGrabbed] = useState(false);
  const [sparks, setSparks] = useState<SparkParticle[]>([]);
  const [isHeating, setIsHeating] = useState(false);

  const burnClipId = useId().replace(/:/g, '');
  const letterRef = useRef<HTMLDivElement | null>(null);
  const letterPaperRef = useRef<HTMLDivElement | null>(null);
  const burnClipPathRef = useRef<SVGPathElement | null>(null);
  const scorchCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fireCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const matchboxRef = useRef<HTMLDivElement | null>(null);
  const strikerRef = useRef<HTMLDivElement | null>(null);
  const matchCursorRef = useRef<HTMLDivElement | null>(null);
  const flameTiltRef = useRef<HTMLDivElement | null>(null);
  const burnVeilRef = useRef<HTMLDivElement | null>(null);

  const stageRef = useRef<RitualStage>('ready');
  const isGrabbedRef = useRef(false);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lastPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const flameTiltValRef = useRef(0);
  const frictionTravelRef = useRef(0);
  const isHeatingRef = useRef(false);
  const sparkIdRef = useRef(1);
  const heatRef = useRef(0);
  const lastScorchStampRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const burnOriginRef = useRef<{ xPct: number; yPct: number }>({ xPct: 50, yPct: 68 });
  const smokeWispsRef = useRef<SmokeWisp[]>([]);
  const emberMotesRef = useRef<EmberMote[]>([]);
  const harmonicsRef = useRef<Harmonic[]>(createBurnHarmonics());
  const enterTimerRef = useRef<number | null>(null);

  const applyMatchTransform = (x: number, y: number, tilt: number) => {
    if (matchCursorRef.current) {
      matchCursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
    if (flameTiltRef.current) {
      flameTiltRef.current.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
    }
  };

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current !== null) {
        window.clearTimeout(enterTimerRef.current);
      }
    };
  }, []);

  // Sync scorch canvas (inside letter) & padded fire canvas (extends beyond letter edges)
  useEffect(() => {
    const el = letterRef.current;
    if (!el) return;

    const syncCanvasSizes = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w <= 0 || h <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const scorchCanvas = scorchCanvasRef.current;
      if (scorchCanvas) {
        const targetW = Math.round(w * dpr);
        const targetH = Math.round(h * dpr);
        if (scorchCanvas.width !== targetW || scorchCanvas.height !== targetH) {
          scorchCanvas.width = targetW;
          scorchCanvas.height = targetH;
          const ctx = scorchCanvas.getContext('2d');
          if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }

      const fireCanvas = fireCanvasRef.current;
      if (fireCanvas) {
        const paddedW = w + FIRE_CANVAS_PAD * 2;
        const paddedH = h + FIRE_CANVAS_PAD * 2;
        const targetW = Math.round(paddedW * dpr);
        const targetH = Math.round(paddedH * dpr);
        if (fireCanvas.width !== targetW || fireCanvas.height !== targetH) {
          fireCanvas.width = targetW;
          fireCanvas.height = targetH;
          const ctx = fireCanvas.getContext('2d');
          if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }
    };

    syncCanvasSizes();
    const ro = new ResizeObserver(syncCanvasSizes);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const spawnSparks = (x: number, y: number, count = 5) => {
    const batch: SparkParticle[] = Array.from({ length: count }).map((_, i) => {
      const angle = -Math.PI + Math.random() * Math.PI * 1.4;
      const dist = 14 + Math.random() * 24;
      return {
        id: sparkIdRef.current++ + i * 0.01,
        x,
        y,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 8,
      };
    });
    setSparks((prev) => [...prev.slice(-10), ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((s) => s.id));
      setSparks((prev) => prev.filter((s) => !ids.has(s.id)));
    }, 520);
  };

  const handleGrabMatch = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage === 'burning' || !isAgeConfirmed) return;
    e.preventDefault();
    const pos = { x: e.clientX, y: e.clientY };
    pointerPosRef.current = pos;
    lastPosRef.current = pos;
    flameTiltValRef.current = 0;
    setIsGrabbed(true);
    isGrabbedRef.current = true;
    window.requestAnimationFrame(() => applyMatchTransform(pos.x, pos.y, 0));
  };

  useEffect(() => {
    if (!isGrabbed) return;
    applyMatchTransform(pointerPosRef.current.x, pointerPosRef.current.y, flameTiltValRef.current);

    const onPointerMove = (e: PointerEvent) => {
      const next = { x: e.clientX, y: e.clientY };
      const dx = next.x - lastPosRef.current.x;
      const dist = Math.hypot(dx, next.y - lastPosRef.current.y);

      pointerPosRef.current = next;
      lastPosRef.current = next;

      const targetTilt = Math.max(-22, Math.min(22, -dx * 0.95));
      flameTiltValRef.current = flameTiltValRef.current * 0.45 + targetTilt * 0.55;
      applyMatchTransform(next.x, next.y, flameTiltValRef.current);

      // Require dragging a smooth horizontal stroke across the striker strip
      if (stageRef.current === 'ready' && strikerRef.current) {
        const sRect = strikerRef.current.getBoundingClientRect();
        const inStriker =
          next.x >= sRect.left - 10 &&
          next.x <= sRect.right + 10 &&
          next.y >= sRect.top - 12 &&
          next.y <= sRect.bottom + 12;

        const horizMove = Math.abs(dx);
        const requiredPx = Math.max(115, Math.min(STRIKE_REQUIRED_PX, Math.round(sRect.width * 0.62)));
        if (inStriker && horizMove > 1.5 && dist > 1.5) {
          frictionTravelRef.current += horizMove;
          if (Math.random() < 0.35) {
            spawnSparks(next.x, next.y, 2);
          }
          if (frictionTravelRef.current >= requiredPx) {
            spawnSparks(next.x, next.y, 9);
            stageRef.current = 'lit';
            setStage('lit');
          }
        }
      }
    };

    const onPointerUp = () => {
      isGrabbedRef.current = false;
      flameTiltValRef.current = 0;
      setIsGrabbed(false);
      if (stageRef.current === 'ready') {
        frictionTravelRef.current = 0;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [isGrabbed]);

  // Continuous organic paper scorch + smoke + fire-front canvas animation
  useEffect(() => {
    if (stage === 'ready') return;

    let rafId = 0;
    let lastTime = performance.now();
    const burnStartTime = stage === 'burning' ? performance.now() : 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const letterEl = letterRef.current;
      const fireCanvas = fireCanvasRef.current;
      const scorchCanvas = scorchCanvasRef.current;
      const fireCtx = fireCanvas?.getContext('2d') ?? null;
      const scorchCtx = scorchCanvas?.getContext('2d') ?? null;

      const w = letterEl?.clientWidth ?? 0;
      const h = letterEl?.clientHeight ?? 0;

      if (fireCtx && w > 0 && h > 0) {
        fireCtx.clearRect(0, 0, w + FIRE_CANVAS_PAD * 2, h + FIRE_CANVAS_PAD * 2);
      }

      // STAGE 1: LIT — flame contact scorching, glowing heat shimmer & smoke wisps
      if (stageRef.current === 'lit' && letterEl) {
        let touchingPaper = false;

        if (isGrabbedRef.current) {
          const lRect = letterEl.getBoundingClientRect();
          const mRect = matchboxRef.current?.getBoundingClientRect();
          const fx = pointerPosRef.current.x;
          const fy = pointerPosRef.current.y - 12;

          const insideLetter =
            fx >= lRect.left && fx <= lRect.right && fy >= lRect.top && fy <= lRect.bottom;
          const insideMatchbox =
            mRect &&
            fx >= mRect.left &&
            fx <= mRect.right &&
            fy >= mRect.top &&
            fy <= mRect.bottom;

          if (insideLetter && !insideMatchbox) {
            touchingPaper = true;
            const localX = fx - lRect.left;
            const localY = fy - lRect.top;

            heatRef.current = Math.min(100, heatRef.current + dt * 118);
            if (!isHeatingRef.current && heatRef.current > 6) {
              isHeatingRef.current = true;
              setIsHeating(true);
            }

            const prev = lastScorchStampRef.current;
            const movedDist = prev ? Math.hypot(localX - prev.x, localY - prev.y) : 999;
            const elapsedSinceStamp = prev ? now - prev.time : 999;

            if (scorchCtx && (movedDist > 5 || elapsedSinceStamp > 55)) {
              lastScorchStampRef.current = { x: localX, y: localY, time: now };
              drawOrganicScorchBlotch(
                scorchCtx,
                localX + (Math.random() - 0.5) * 3,
                localY + (Math.random() - 0.5) * 3,
                9 + (heatRef.current / 100) * 14,
                heatRef.current / 100
              );
            }

            if (fireCtx) {
              const cx = localX + FIRE_CANVAS_PAD;
              const cy = localY + FIRE_CANVAS_PAD;
              const pulse = 0.85 + 0.15 * Math.sin(now * 0.025);
              const heatRatio = heatRef.current / 100;
              const emberGrad = fireCtx.createRadialGradient(
                cx,
                cy,
                0,
                cx,
                cy,
                (14 + heatRatio * 14) * pulse
              );
              emberGrad.addColorStop(0, `rgba(255, 224, 150, ${0.25 + heatRatio * 0.6})`);
              emberGrad.addColorStop(0.35, `rgba(232, 108, 38, ${0.18 + heatRatio * 0.5})`);
              emberGrad.addColorStop(0.75, `rgba(110, 48, 22, ${0.08 + heatRatio * 0.2})`);
              emberGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
              fireCtx.fillStyle = emberGrad;
              fireCtx.beginPath();
              fireCtx.arc(cx, cy, 28, 0, Math.PI * 2);
              fireCtx.fill();
            }

            if (Math.random() < 0.4) {
              smokeWispsRef.current.push({
                x: localX + FIRE_CANVAS_PAD + (Math.random() - 0.5) * 8,
                y: localY + FIRE_CANVAS_PAD - 2,
                vx: (Math.random() - 0.5) * 12,
                vy: -24 - Math.random() * 24,
                radius: 5 + Math.random() * 6,
                alpha: 0.22 + Math.random() * 0.12,
                age: 0,
                maxAge: 0.9 + Math.random() * 0.55,
                phase: Math.random() * Math.PI * 2,
              });
            }

            if (heatRef.current >= 100) {
              burnOriginRef.current = {
                xPct: Math.max(8, Math.min(92, (localX / Math.max(1, w)) * 100)),
                yPct: Math.max(8, Math.min(92, (localY / Math.max(1, h)) * 100)),
              };
              harmonicsRef.current = createBurnHarmonics();
              isGrabbedRef.current = false;
              setIsGrabbed(false);
              stageRef.current = 'burning';
              setStage('burning');
              // Trigger Residence entrance while final embers & wisps are still drifting away (seamless cross-dissolve)
              enterTimerRef.current = window.setTimeout(() => {
                onEnter();
              }, 1260);
              return;
            }
          }
        }

        if (!touchingPaper && heatRef.current > 0) {
          heatRef.current = Math.max(0, heatRef.current - dt * 42);
          if (isHeatingRef.current && heatRef.current <= 6) {
            isHeatingRef.current = false;
            setIsHeating(false);
          }
        }

        if (Math.abs(flameTiltValRef.current) > 0.25) {
          flameTiltValRef.current *= 0.86;
          if (flameTiltRef.current) {
            flameTiltRef.current.style.transform = `rotate(${flameTiltValRef.current.toFixed(2)}deg)`;
          }
        } else if (flameTiltValRef.current !== 0) {
          flameTiltValRef.current = 0;
          if (flameTiltRef.current) {
            flameTiltRef.current.style.transform = 'rotate(0deg)';
          }
        }
      }

      // STAGE 2: BURNING — silky paper consumption easing into airy blush veil
      if (stageRef.current === 'burning' && w > 0 && h > 0) {
        const elapsed = (now - burnStartTime) / 1000;
        const duration = 1.65;
        const progress = Math.min(1, elapsed / duration);
        // Smooth organic S-curve so ignition catches gently and opens effortlessly
        const eased =
          progress < 0.5
            ? 2 * Math.pow(progress, 2.05)
            : 1 - Math.pow(-2 * progress + 2, 2.15) / 2;

        // Softly bloom a rosy cream light veil over the final third of the burn
        if (burnVeilRef.current) {
          const veilProgress = Math.max(0, (progress - 0.52) / 0.48);
          burnVeilRef.current.style.opacity = String(Math.min(0.88, veilProgress * veilProgress * 0.88));
        }

        const ox = (burnOriginRef.current.xPct / 100) * w;
        const oy = (burnOriginRef.current.yPct / 100) * h;
        const maxDiag = Math.hypot(w, h) * 1.48;
        const baseR = 8 + eased * maxDiag;

        const segments = 96;
        const holePtsNorm: string[] = [];
        const edgePtsPx: { x: number; y: number }[] = [];

        for (let i = 0; i < segments; i++) {
          const theta = ((segments - i) / segments) * Math.PI * 2;
          const r = evalBurnRadius(theta, baseR, harmonicsRef.current, elapsed);
          const px = ox + Math.cos(theta) * r;
          const py = oy + Math.sin(theta) * r;
          edgePtsPx.push({ x: px + FIRE_CANVAS_PAD, y: py + FIRE_CANVAS_PAD });
          holePtsNorm.push(`${(px / w).toFixed(4)} ${(py / h).toFixed(4)}`);
        }

        // Update SVG clipPath using two distinct M...Z subpaths (zero diagonal seam line!)
        if (letterPaperRef.current && burnClipPathRef.current) {
          letterPaperRef.current.style.boxShadow = 'none';
          letterPaperRef.current.style.border = 'none';
          if (progress >= 1) {
            letterPaperRef.current.style.opacity = '0';
            burnClipPathRef.current.setAttribute('d', 'M 0 0 Z');
          } else {
            const tailFade =
              progress >= 0.72 ? Math.max(0, 1 - Math.pow((progress - 0.72) / 0.28, 1.4)) : 1;
            letterPaperRef.current.style.opacity = String(tailFade);
            letterPaperRef.current.style.clipPath = `url(#${burnClipId})`;
            burnClipPathRef.current.setAttribute(
              'd',
              `M 0 0 L 1 0 L 1 1 L 0 1 Z M ${holePtsNorm.join(' L ')} Z`
            );
          }
        }

        if (fireCtx && progress < 0.96) {
          const edgeAlpha = progress > 0.68 ? Math.max(0, 1 - (progress - 0.68) / 0.28) : 1;

          const traceBurnLoop = () => {
            fireCtx.beginPath();
            for (let i = 0; i < edgePtsPx.length; i++) {
              const p = edgePtsPx[i];
              if (i === 0) fireCtx.moveTo(p.x, p.y);
              else fireCtx.lineTo(p.x, p.y);
            }
            fireCtx.closePath();
          };

          // Clip charred paper crust strictly to the paper sheet area
          fireCtx.save();
          fireCtx.globalAlpha = edgeAlpha;
          fireCtx.beginPath();
          fireCtx.rect(FIRE_CANVAS_PAD, FIRE_CANVAS_PAD, w, h);
          fireCtx.clip();

          fireCtx.lineJoin = 'round';
          fireCtx.lineCap = 'round';

          // Soft toasted paper feathering
          traceBurnLoop();
          fireCtx.strokeStyle = 'rgba(138, 74, 30, 0.22)';
          fireCtx.lineWidth = 18;
          fireCtx.stroke();

          traceBurnLoop();
          fireCtx.strokeStyle = 'rgba(92, 42, 18, 0.46)';
          fireCtx.lineWidth = 8.5;
          fireCtx.stroke();

          // Delicate charred black-brown paper rim
          traceBurnLoop();
          fireCtx.strokeStyle = 'rgba(26, 16, 14, 0.92)';
          fireCtx.lineWidth = 3.6;
          fireCtx.stroke();

          // Subtle organic smoldering glow along the edge (smooth continuous ember warmth)
          for (let i = 0; i < edgePtsPx.length; i++) {
            const p0 = edgePtsPx[i];
            const p1 = edgePtsPx[(i + 1) % edgePtsPx.length];

            const inSheet =
              p0.x >= FIRE_CANVAS_PAD - 6 &&
              p0.x <= FIRE_CANVAS_PAD + w + 6 &&
              p0.y >= FIRE_CANVAS_PAD - 6 &&
              p0.y <= FIRE_CANVAS_PAD + h + 6;
            if (!inSheet) continue;

            const segGlow =
              0.35 + 0.65 * Math.sin(i * 0.42 + elapsed * 8.5 + Math.cos(i * 0.95));
            if (segGlow <= 0.28) continue;

            fireCtx.beginPath();
            fireCtx.moveTo(p0.x, p0.y);
            fireCtx.lineTo(p1.x, p1.y);
            fireCtx.strokeStyle =
              segGlow > 0.84
                ? `rgba(255, 224, 150, ${Math.min(0.9, segGlow)})`
                : `rgba(222, 86, 30, ${Math.min(0.75, segGlow * 0.72)})`;
            fireCtx.lineWidth = segGlow > 0.84 ? 1.8 : 2.1;
            fireCtx.shadowColor = 'rgba(235, 108, 38, 0.75)';
            fireCtx.shadowBlur = segGlow > 0.78 ? 8 : 4;
            fireCtx.stroke();

            if (Math.random() < 0.045 * segGlow) {
              emberMotesRef.current.push({
                x: p0.x,
                y: p0.y,
                vx: (Math.random() - 0.5) * 28,
                vy: -28 - Math.random() * 48,
                size: 1.1 + Math.random() * 2,
                life: 0,
                maxLife: 0.6 + Math.random() * 0.6,
                hot: Math.random() < 0.6,
              });
            }
            if (Math.random() < 0.025) {
              smokeWispsRef.current.push({
                x: p0.x,
                y: p0.y,
                vx: (Math.random() - 0.5) * 18,
                vy: -26 - Math.random() * 34,
                radius: 7 + Math.random() * 10,
                alpha: 0.22 + Math.random() * 0.14,
                age: 0,
                maxAge: 0.9 + Math.random() * 0.45,
                phase: Math.random() * Math.PI * 2,
              });
            }
          }
          fireCtx.restore();
        }
      }

      // Render smoke wisps & rising ash/embers freely across the expanded padded fireCanvas
      if (fireCtx) {
        const nextSmoke: SmokeWisp[] = [];
        for (const s of smokeWispsRef.current) {
          const age = s.age + dt;
          if (age >= s.maxAge) continue;
          const t = age / s.maxAge;
          const x = s.x + s.vx * dt + Math.sin(now * 0.004 + s.phase) * 12 * dt;
          const y = s.y + s.vy * dt;
          const r = s.radius * (1 + t * 1.45);
          const curAlpha = s.alpha * Math.sin(t * Math.PI);

          const grad = fireCtx.createRadialGradient(x, y, 0, x, y, r);
          grad.addColorStop(0, `rgba(218, 206, 212, ${curAlpha})`);
          grad.addColorStop(0.5, `rgba(148, 134, 142, ${curAlpha * 0.55})`);
          grad.addColorStop(1, 'rgba(148, 134, 142, 0)');
          fireCtx.fillStyle = grad;
          fireCtx.beginPath();
          fireCtx.arc(x, y, r, 0, Math.PI * 2);
          fireCtx.fill();

          nextSmoke.push({ ...s, x, y, age });
        }
        smokeWispsRef.current = nextSmoke.slice(-28);

        const nextEmbers: EmberMote[] = [];
        for (const m of emberMotesRef.current) {
          const life = m.life + dt;
          if (life >= m.maxLife) continue;
          const t = life / m.maxLife;
          const x = m.x + m.vx * dt + Math.sin(now * 0.01 + m.size) * 8 * dt;
          const y = m.y + m.vy * dt;
          const a = (1 - t) * 0.95;

          if (m.hot) {
            const radius = m.size * (1 - t * 0.45);
            fireCtx.fillStyle = `rgba(235, 108, 42, ${a * 0.34})`;
            fireCtx.beginPath();
            fireCtx.arc(x, y, radius * 2.2, 0, Math.PI * 2);
            fireCtx.fill();

            fireCtx.fillStyle = `rgba(255, ${Math.round(215 - t * 125)}, 95, ${a})`;
            fireCtx.beginPath();
            fireCtx.arc(x, y, radius, 0, Math.PI * 2);
            fireCtx.fill();
          } else {
            fireCtx.save();
            fireCtx.fillStyle = `rgba(38, 27, 30, ${a * 0.85})`;
            fireCtx.translate(x, y);
            fireCtx.rotate(life * 4);
            fireCtx.fillRect(-m.size, -m.size * 0.6, m.size * 2, m.size * 1.2);
            fireCtx.restore();
          }

          nextEmbers.push({ ...m, x, y, life });
        }
        emberMotesRef.current = nextEmbers.slice(-40);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [stage, onEnter]);

  const isMatchLit = stage === 'lit' || stage === 'burning';

  const statusPrompt =
    stage === 'ready'
      ? !isAgeConfirmed
        ? 'Tích vào ô cam kết đủ 18 tuổi để mở khóa que diêm'
        : isGrabbed
        ? 'Kéo quẹt 1 đoạn dọc dải nhám để đánh lửa'
        : 'Kéo que diêm quẹt 1 đoạn trên dải nhám để đánh lửa'
      : stage === 'lit'
      ? isHeating
        ? 'Giữ ngọn lửa thêm chút để giấy bắt cháy...'
        : 'Chạm ngọn lửa lên giấy thư để đốt'
      : 'Lá thư đang hóa tro...';

  return (
    <motion.div
      key="opening-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.025, transition: { duration: 0.92, ease: [0.22, 1, 0.36, 1] } }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-0 z-50 flex flex-col items-center bg-[#F2DFE7] px-3.5 sm:px-5 py-4 sm:py-6 overflow-x-hidden ${
        isGrabbed ? 'overflow-hidden touch-none cursor-grabbing' : 'overflow-y-auto'
      }`}
    >
      {/* Inline SVG evenodd clipPath with two disjoint M...Z subpaths (prevents Chromium polygon seam artifacts) */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id={burnClipId} clipPathUnits="objectBoundingBox">
            <path
              ref={burnClipPathRef}
              clipRule="evenodd"
              d="M 0 0 L 1 0 L 1 1 L 0 1 Z"
            />
          </clipPath>
        </defs>
      </svg>

      {/* Layered Atmospheric Crossfade (GPU opacity transitions — zero radial-gradient snapping!) */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 45%, rgba(255, 246, 250, 0.92) 0%, rgba(238, 212, 223, 0.92) 55%, rgba(206, 170, 186, 0.94) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none fixed inset-0 transition-opacity duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          stage === 'lit' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 50%, rgba(255, 236, 222, 0.92) 0%, rgba(236, 206, 217, 0.92) 56%, rgba(190, 149, 167, 0.94) 100%)',
        }}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none fixed inset-0 transition-opacity duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          stage === 'burning' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 78% 68% at 50% 48%, rgba(255, 222, 200, 0.85) 0%, rgba(214, 172, 188, 0.88) 54%, rgba(164, 118, 138, 0.9) 100%)',
        }}
        aria-hidden="true"
      />
      {/* Soft rose-cream dissolving veil driven by burn progress for a seamless handoff */}
      <div
        ref={burnVeilRef}
        className="pointer-events-none fixed inset-0 opacity-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(253, 245, 248, 0.96) 0%, rgba(244, 230, 236, 0.94) 65%, rgba(238, 218, 227, 0.92) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Misty ribbon garlands with gentle arrival */}
      <motion.img
        src={SITE_ASSETS.ribbonGarland}
        alt=""
        aria-hidden="true"
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: stage === 'burning' ? 0.12 : 0.28, y: 0 }}
        transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed -bottom-10 -right-8 w-[320px] sm:w-[440px] saturate-[0.4] select-none"
      />
      <motion.img
        src={SITE_ASSETS.ribbonGarland}
        alt=""
        aria-hidden="true"
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: stage === 'burning' ? 0.08 : 0.22, y: 0 }}
        transition={{ duration: 1.15, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed -bottom-10 -left-10 w-[280px] sm:w-[390px] saturate-[0.4] scale-x-[-1] select-none"
      />

      {/* Friction Sparks */}
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
        {sparks.map((s) => (
          <motion.span
            key={s.id}
            initial={{ x: s.x, y: s.y, opacity: 1, scale: 1 }}
            animate={{ x: s.x + s.dx, y: s.y + s.dy, opacity: 0, scale: 0.15 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[#FFE6AD] shadow-[0_0_8px_#E88348]"
          />
        ))}
      </div>

      {/* Long Dragged Matchstick Following Pointer (updated via direct DOM ref — zero React re-renders) */}
      {isGrabbed && stage !== 'burning' && (
        <div
          ref={matchCursorRef}
          aria-hidden="true"
          style={{
            transform: `translate3d(${pointerPosRef.current.x}px, ${pointerPosRef.current.y}px, 0)`,
          }}
          className="pointer-events-none fixed top-0 left-0 z-50 will-change-transform"
        >
          <AnimatePresence>
            {isMatchLit && (
              <motion.div
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="absolute -left-10 -top-12 h-24 w-24 rounded-full bg-[#F5B97C]/38 blur-md"
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {isMatchLit && (
              <motion.div
                initial={{ opacity: 0, scale: 0.35, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.3 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                className="absolute -left-2.5 -top-7 origin-bottom"
              >
                <div ref={flameTiltRef} className="origin-bottom will-change-transform">
                  <div className="candle-flicker origin-bottom">
                    <svg viewBox="0 0 22 32" className="w-5 h-7 drop-shadow-[0_0_9px_rgba(242,174,114,0.88)]">
                      <path
                        d="M11 1C11 1 20 12 20 20.5C20 26.5 16 30.5 11 30.5C6 30.5 2 26.5 2 20.5C2 12 11 1 11 1Z"
                        fill="#E5844A"
                      />
                      <path
                        d="M11 10C11 10 15.8 16.5 15.8 21.8C15.8 25.5 13.7 28 11 28C8.3 28 6.2 25.5 6.2 21.8C6.2 16.5 11 10 11 10Z"
                        fill="#FFEAB8"
                      />
                    </svg>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="origin-top-left rotate-[34deg] -translate-x-1 -translate-y-1 flex items-center drop-shadow-[0_8px_14px_rgba(38,28,36,0.34)]">
            <span
              className={`block h-2.5 w-3.5 shrink-0 rounded-full border border-[#332832]/30 transition-colors duration-300 ${
                isMatchLit ? 'bg-[#3D2824]' : 'bg-[#7A3F49]'
              }`}
            />
            <span className="block h-1.5 w-[150px] sm:w-[225px] -ml-1 rounded-r-full bg-gradient-to-r from-[#C8A782] to-[#DEC5A6]" />
          </div>
        </div>
      )}

      {/* COMPACT LOVE LETTER with graceful staggered entrance */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.968 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 my-auto w-full max-w-md flex flex-col items-center"
      >
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.88 }}
          animate={
            stage === 'burning'
              ? { opacity: 0, y: -16, scale: 0.88, rotate: -4 }
              : { opacity: 1, y: 0, scale: 1, rotate: 0 }
          }
          transition={
            stage === 'burning'
              ? { delay: 0.38, duration: 0.72, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0.72, delay: 0.16, ease: [0.16, 1, 0.3, 1] }
          }
          className="relative z-40 flex justify-center -mb-5"
        >
          <SatinBowBadge size="md" />
        </motion.div>

        <div ref={letterRef} className="relative w-full">
          {/* Paper Layer — progressively eaten away via organic evenodd clip-path when burning */}
          <div
            ref={letterPaperRef}
            className={`relative w-full rounded-sm bg-[#FAF4F7]/97 overflow-hidden transition-all duration-300 ${
              stage === 'burning'
                ? 'shadow-none border-transparent'
                : 'border border-[#BFA3B0] shadow-[0_22px_55px_rgba(88,48,68,0.18)]'
            }`}
          >
            <div
              className={`pointer-events-none absolute inset-2 z-10 transition-opacity ${
                stage === 'burning' ? 'opacity-0' : 'border border-[#D8C1CC]'
              }`}
              aria-hidden="true"
            />

            <PinkLinenSwatch className="absolute -top-6 -left-8 w-36 h-36 opacity-28" />
            <CalligraphyOverlay className="absolute top-10 -right-6 w-36 h-32 opacity-28 rotate-6" />
            <BotanicalCollageOverlay className="absolute -bottom-5 -left-5 w-36 h-30 opacity-38" />

            <PinkFloralLaceEdge className="hidden sm:block absolute top-0 bottom-0 left-1 w-5 opacity-50" />
            <PinkFloralLaceEdge className="hidden sm:block absolute top-0 bottom-0 right-1 w-5 opacity-50 scale-x-[-1]" />

            <PressedFlowerSprig
              variant="rose"
              className="hidden sm:block absolute bottom-4 right-4 w-10 h-15 opacity-80 rotate-6 z-20"
            />

            {/* Accumulated organic paper scorch stains (clipped along with paper) */}
            <canvas
              ref={scorchCanvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 h-full w-full mix-blend-multiply"
            />

            <div className="relative z-20 px-4 pt-8 pb-5 sm:px-9 sm:pt-10 sm:pb-6 text-center">
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="text-[10px] uppercase tracking-[0.28em] text-[#8B576D] mb-1.5"
              >
                Rêve Interdit · 18+
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="font-serif text-[1.8rem] sm:text-[2.15rem] font-light tracking-[0.08em] sm:tracking-[0.1em] text-[#452836] leading-tight"
              >
                NHẬT CHIẾU MÂY TRÔI
              </motion.h1>

              {/* VINTAGE POCKET MATCHBOX WITH 18+ RESPONSIBILITY CHECKBOX */}
              <div ref={matchboxRef} className="mt-5 mx-auto max-w-sm select-none">
                <div className="relative rounded-[3px] border border-[#9E657E] bg-gradient-to-b from-[#78495E] to-[#61384A] px-4 pt-3.5 pb-4 text-[#FFF7FA] shadow-[0_10px_24px_rgba(96,52,72,0.22)]">
                  <div
                    className="pointer-events-none absolute inset-1.5 border border-[#F5D6E3]/40"
                    aria-hidden="true"
                  />

                  <p className="relative z-10 text-[9px] uppercase tracking-[0.26em] text-[#F5D6E3]">
                    Allumettes · Cam Kết 18+
                  </p>

                  <label className="relative z-10 mt-2 flex items-start gap-2.5 cursor-pointer text-left select-none group">
                    <input
                      type="checkbox"
                      checked={isAgeConfirmed}
                      onChange={(e) => setIsAgeConfirmed(e.target.checked)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition-colors ${
                        isAgeConfirmed
                          ? 'border-[#FFE3A3] bg-[#E5844A] text-[#FFFFFF]'
                          : 'border-[#F5D6E3]/60 bg-[#4E2C3B] group-hover:border-[#FFE3A3]'
                      }`}
                    >
                      {isAgeConfirmed && (
                        <svg viewBox="0 0 12 12" className="h-3 w-3 stroke-current stroke-[2.2] fill-none">
                          <path d="M2.5 6.5L4.8 8.8L9.5 3.5" />
                        </svg>
                      )}
                    </span>
                    <span className="font-serif italic text-[13px] sm:text-[13.5px] leading-snug text-[#FFFFFF]">
                      “Tôi xác nhận đã đủ 18 tuổi và hoàn toàn chịu trách nhiệm khi bước vào không gian này.”
                    </span>
                  </label>

                  {/* Long Matchstick Drawer Slot */}
                  <div className="relative z-10 mt-3 h-10 rounded-[2px] border border-dashed border-[#F2CADB]/50 bg-[#4E2C3B] flex items-center justify-center px-3">
                    {stage !== 'burning' && (
                      <div
                        onPointerDown={handleGrabMatch}
                        role="slider"
                        aria-label="Que diêm gỗ — giữ và kéo quẹt một đoạn trên dải nhám hộp diêm để xác nhận và đốt thư"
                        aria-valuetext={statusPrompt}
                        tabIndex={0}
                        className={`relative z-10 flex items-center px-2 py-1.5 touch-none transition-all ${
                          !isAgeConfirmed
                            ? 'opacity-40 cursor-not-allowed filter saturate-50'
                            : isGrabbed
                            ? 'opacity-0 pointer-events-none'
                            : 'opacity-100 cursor-grab hover:scale-105'
                        }`}
                      >
                        {!isGrabbed && isAgeConfirmed && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-1 rounded-full border border-[#D7C6CD]/40 animate-pulse"
                          />
                        )}
                        <span className="relative flex items-center justify-center">
                          {isMatchLit && (
                            <span className="candle-flicker absolute -top-5 left-1/2 -translate-x-1/2">
                              <svg viewBox="0 0 20 30" className="w-3.5 h-5 drop-shadow-[0_0_6px_rgba(242,174,114,0.85)]">
                                <path
                                  d="M10 1C10 1 18 11 18 19C18 24.5 14.4 28.5 10 28.5C5.6 28.5 2 24.5 2 19C2 11 10 1 10 1Z"
                                  fill="#E5844A"
                                />
                                <path
                                  d="M10 9C10 9 14.5 15 14.5 20.2C14.5 23.8 12.5 26.2 10 26.2C7.5 26.2 5.5 23.8 5.5 20.2C5.5 15 10 9 10 9Z"
                                  fill="#FFE8B5"
                                />
                              </svg>
                            </span>
                          )}
                          <span
                            className={`block h-2.5 w-3.5 shrink-0 rounded-full border border-[#E9DCE1]/25 ${
                              isMatchLit ? 'bg-[#46312D]' : 'bg-[#A64F5B]'
                            }`}
                          />
                        </span>
                        <span className="block h-1.5 w-[150px] sm:w-[220px] -ml-0.5 rounded-r-full bg-gradient-to-r from-[#C8A782] to-[#DEC5A6]" />
                      </div>
                    )}

                    {(isGrabbed || stage === 'burning') && (
                      <span className="pointer-events-none font-serif italic text-[11px] text-[#A69AA5]">
                        {stage === 'burning' ? '...' : 'Đang cầm diêm...'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Textured Phosphorus Striker Strip Along Bottom Rim (no yellow progress bar) */}
                <div
                  ref={strikerRef}
                  className="relative mx-auto w-[96%] h-5 sm:h-4 rounded-b-[3px] border border-t-0 border-[#261D25] overflow-hidden"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, #5E4045 0px, #442B30 2px, #704E54 4px)',
                  }}
                />
              </div>

              <div className="mt-3 min-h-[1.25rem] flex items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={statusPrompt}
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="font-serif italic text-[12.5px] text-[#725966]"
                  >
                    {statusPrompt}
                  </motion.p>
                </AnimatePresence>
              </div>

              <motion.div
                initial={{ opacity: 0, scale: 0.86 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.65, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="mt-3.5 flex justify-center"
              >
                <WaxSeal monogram="R" size="sm" />
              </motion.div>
            </div>

            <RuffleLaceTrim color="#E9DCE1" strokeColor="#C8C1C7" />
          </div>

          {/* Unclipped Fire Edge, Glowing Embers & Rising Smoke Overlay (padded beyond letter bounds) */}
          <canvas
            ref={fireCanvasRef}
            aria-hidden="true"
            style={{
              top: -FIRE_CANVAS_PAD,
              left: -FIRE_CANVAS_PAD,
              width: `calc(100% + ${FIRE_CANVAS_PAD * 2}px)`,
              height: `calc(100% + ${FIRE_CANVAS_PAD * 2}px)`,
            }}
            className="pointer-events-none absolute z-30"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
