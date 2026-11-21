"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { Sparkles, RefreshCcw, Send } from "lucide-react";
import { romanticAudio } from "@/lib/audio";
import "./cupid-tree.css";

export default function CupidTreeModule({
  onClose,
  isModal = false,
}: {
  onClose?: () => void;
  isModal?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wishRef = useRef<HTMLDivElement>(null);

  const heroRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const motesRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const targetHeartRef = useRef<HTMLSpanElement>(null);
  const heartGlowRef = useRef<HTMLSpanElement>(null);
  const aimRef = useRef<HTMLDivElement>(null);

  const archeryRef = useRef<HTMLDivElement>(null);
  const bowRef = useRef<SVGSVGElement>(null);
  const arrowRef = useRef<SVGSVGElement>(null);
  const strLRef = useRef<SVGLineElement>(null);
  const strRRef = useRef<SVGLineElement>(null);
  const servingRef = useRef<SVGCircleElement>(null);
  const tipRef = useRef<SVGCircleElement>(null);

  const floodRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const fgridRef = useRef<HTMLDivElement>(null);
  const kEyebrowRef = useRef<HTMLParagraphElement>(null);
  const kSubRef = useRef<HTMLParagraphElement>(null);
  const barTopRef = useRef<HTMLDivElement>(null);
  const barBotRef = useRef<HTMLDivElement>(null);
  const ulineRef = useRef<SVGPathElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const replayRef = useRef<HTMLButtonElement>(null);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAutoButton, setShowAutoButton] = useState(true);

  // Math helpers
  const rand = (a: number, b: number) => a + Math.random() * (b - a);
  const pick = <T,>(a: T[]): T => a[(Math.random() * a.length) | 0];
  const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
  const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
  const easeOutBack = (t: number) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  const shade = (hex: string, amt: number) => {
    const n = parseInt(hex.slice(1), 16);
    const r = clamp((n >> 16) + amt, 0, 255);
    const g = clamp(((n >> 8) & 255) + amt, 0, 255);
    const b = clamp((n & 255) + amt, 0, 255);
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  };

  // State refs for animation loop & tree engine
  const treeState = useRef<{
    treeRAF: number;
    treeStartT: number;
    treeLastT: number;
    lastPetal: number;
    replayArmed: boolean;
    bdayDone: boolean;
    filmTL: gsap.core.Timeline | null;
    beatTL: gsap.core.Timeline | null;
    played: boolean;
    drawing: boolean;
    startPX: number;
    startPY: number;
    startDraw: number;
    curDraw: number;
    maxDraw: number;
    arrowBaseX: number;
    arrowBaseY: number;
    pullUX: number;
    pullUY: number;
    svgScale: number;
    nockProxy: { val: number };
    REST_NOCK: number;
    W: number;
    H: number;
    dpr: number;
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    groundY: number;
    branches: any[];
    hearts: any[];
    petals: any[];
    rested: any[];
    orbs: any[];
    floaters: any[];
    twinkles: any[];
    bgGrad: CanvasGradient | null;
    glowGrad: CanvasGradient | null;
    groundGrad: CanvasGradient | null;
    SPR: { crisp: HTMLCanvasElement[]; soft: HTMLCanvasElement[] };
    BOKEH: HTMLCanvasElement[];
    SPARKLE: HTMLCanvasElement | null;
    heartPoly: [number, number][] | null;
    line1Chars: HTMLSpanElement[];
    line2Chars: HTMLSpanElement[];
  }>({
    treeRAF: 0,
    treeStartT: 0,
    treeLastT: 0,
    lastPetal: 0,
    replayArmed: false,
    bdayDone: false,
    filmTL: null,
    beatTL: null,
    played: false,
    drawing: false,
    startPX: 0,
    startPY: 0,
    startDraw: 0,
    curDraw: 0,
    maxDraw: 120,
    arrowBaseX: 0,
    arrowBaseY: 0,
    pullUX: 0,
    pullUY: 1,
    svgScale: 1,
    nockProxy: { val: 96 },
    REST_NOCK: 96,
    W: 0,
    H: 0,
    dpr: 1,
    cx: 0,
    cy: 0,
    rx: 0,
    ry: 0,
    groundY: 0,
    branches: [],
    hearts: [],
    petals: [],
    rested: [],
    orbs: [],
    floaters: [],
    twinkles: [],
    bgGrad: null,
    glowGrad: null,
    groundGrad: null,
    SPR: { crisp: [], soft: [] },
    BOKEH: [],
    SPARKLE: null,
    heartPoly: null,
    line1Chars: [],
    line2Chars: [],
  });

  const BLOSSOM = [
    { c0: "#ffe1ec", c1: "#ff80aa" },
    { c0: "#ffd0e0", c1: "#f4577f" },
    { c0: "#ffc4d2", c1: "#e23b67" },
    { c0: "#ffd9c4", c1: "#ff8a5b" },
    { c0: "#ffeec2", c1: "#f6b13e" },
    { c0: "#ffd2e6", c1: "#e84d9a" },
  ];

  const T_DUR = {
    trunkStart: 0.10,
    branchSpan: 1.80,
    bloomT0: 1.25,
    bloomSpan: 2.00,
    petalT0: 2.45,
    noteStart: 0.45,
    done: 4.60,
  };

  const heartShape = (c: CanvasRenderingContext2D, x: number, top: number, w: number, h: number) => {
    c.beginPath();
    c.moveTo(x, top + h * 0.28);
    c.bezierCurveTo(x, top, x - w * 0.5, top, x - w * 0.5, top + h * 0.28);
    c.bezierCurveTo(x - w * 0.5, top + h * 0.60, x - w * 0.16, top + h * 0.80, x, top + h);
    c.bezierCurveTo(x + w * 0.16, top + h * 0.80, x + w * 0.5, top + h * 0.60, x + w * 0.5, top + h * 0.28);
    c.bezierCurveTo(x + w * 0.5, top, x, top, x, top + h * 0.28);
    c.closePath();
  };

  const makeBlossom = ({ c0, c1 }: { c0: string; c1: string }, soft: boolean) => {
    const SS = 168;
    const cv = document.createElement("canvas");
    cv.width = cv.height = SS;
    const c = cv.getContext("2d");
    if (!c) return cv;
    const w = SS * 0.62, h = SS * 0.58, x = SS / 2, top = SS * 0.17;

    c.save();
    c.shadowColor = "rgba(150,38,72,0.32)";
    c.shadowBlur = SS * 0.085;
    c.shadowOffsetY = SS * 0.05;
    c.fillStyle = c1;
    heartShape(c, x, top, w, h);
    c.fill();
    c.restore();

    const g = c.createRadialGradient(x - w * 0.20, top + h * 0.20, h * 0.04, x, top + h * 0.42, h * 0.92);
    g.addColorStop(0, c0);
    g.addColorStop(0.55, c1);
    g.addColorStop(1, shade(c1, -26));
    heartShape(c, x, top, w, h);
    c.fillStyle = g;
    c.fill();

    c.save();
    heartShape(c, x, top, w, h);
    c.clip();
    const g2 = c.createLinearGradient(0, top, 0, top + h);
    g2.addColorStop(0, "rgba(255,255,255,0)");
    g2.addColorStop(0.65, "rgba(110,16,46,0)");
    g2.addColorStop(1, "rgba(110,16,46,0.26)");
    c.fillStyle = g2;
    c.fillRect(0, 0, SS, SS);
    c.globalAlpha = 0.55;
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.ellipse(x - w * 0.15, top + h * 0.24, w * 0.17, h * 0.11, -0.5, 0, Math.PI * 2);
    c.fill();
    c.restore();

    if (!soft) return cv;

    const cv2 = document.createElement("canvas");
    cv2.width = cv2.height = SS;
    const c2 = cv2.getContext("2d");
    if (!c2) return cv;
    c2.filter = "blur(2.6px)";
    c2.drawImage(cv, 0, 0);
    c2.filter = "none";
    c2.globalCompositeOperation = "source-atop";
    c2.globalAlpha = 0.42;
    c2.fillStyle = "#fff3ea";
    c2.fillRect(0, 0, SS, SS);
    return cv2;
  };

  const makeBokeh = (rgb: string) => {
    const S = 128, cv = document.createElement("canvas");
    cv.width = cv.height = S;
    const c = cv.getContext("2d");
    if (!c) return cv;
    const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, `rgba(${rgb},0.9)`);
    g.addColorStop(0.45, `rgba(${rgb},0.22)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, S, S);
    return cv;
  };

  const makeSparkle = () => {
    const S = 64, cv = document.createElement("canvas");
    cv.width = cv.height = S;
    const c = cv.getContext("2d");
    if (!c) return cv;
    const m = S / 2;
    const g = c.createRadialGradient(m, m, 0, m, m, m);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.25, "rgba(255,236,200,0.5)");
    g.addColorStop(1, "rgba(255,236,200,0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(m, m, m, 0, 6.2832);
    c.fill();
    c.fillStyle = "rgba(255,255,255,0.95)";
    c.translate(m, m);
    for (let k = 0; k < 2; k++) {
      c.beginPath();
      c.moveTo(0, -m);
      c.quadraticCurveTo(0, 0, m, 0);
      c.quadraticCurveTo(0, 0, 0, m);
      c.quadraticCurveTo(0, 0, -m, 0);
      c.quadraticCurveTo(0, 0, 0, -m);
      c.fill();
      c.rotate(Math.PI / 4);
      c.scale(0.5, 0.5);
    }
    return cv;
  };

  const buildHeartPoly = () => {
    const raw: [number, number][] = [];
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      raw.push([x, y]);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
    const hw = (maxX - minX) / 2, hh = (maxY - minY) / 2;
    treeState.current.heartPoly = raw.map(([x, y]) => [(x - midX) / hw, (y - midY) / hh]);
  };

  const pointInPoly = (x: number, y: number) => {
    let inside = false;
    const p = treeState.current.heartPoly;
    if (!p) return false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y !== yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
    return inside;
  };

  const quad = (b: any, t: number) => {
    const m = 1 - t, a = m * m, k = 2 * m * t, d = t * t;
    return {
      x: a * b.x1 + k * b.cx + d * b.x2,
      y: a * b.y1 + k * b.cy + d * b.y2,
    };
  };

  const barkGrad = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, depth: number) => {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, `hsl(348 26% ${26 + depth * 3}%)`);
    g.addColorStop(1, `hsl(346 24% ${40 + depth * 5}%)`);
    return g;
  };

  const applyNock = () => {
    const y = treeState.current.nockProxy.val;
    if (strLRef.current) strLRef.current.setAttribute("y2", String(y));
    if (strRRef.current) strRRef.current.setAttribute("y2", String(y));
    if (servingRef.current) servingRef.current.setAttribute("cy", String(y));
  };

  const setDraw = useCallback((d: number) => {
    const ts = treeState.current;
    ts.curDraw = clamp(d, 0, ts.maxDraw);
    if (arrowRef.current) {
      gsap.set(arrowRef.current, { x: ts.arrowBaseX, y: ts.arrowBaseY + ts.curDraw });
    }
    ts.nockProxy.val = ts.REST_NOCK + ts.curDraw / ts.svgScale;
    applyNock();
    if (aimRef.current) {
      gsap.set(aimRef.current, { opacity: 0.55 * (ts.curDraw / ts.maxDraw) });
    }
  }, []);

  const refreshRig = useCallback(() => {
    const ts = treeState.current;
    const gripX = ts.W * 0.24, gripY = ts.H * 0.76;
    const heartX = ts.W * 0.5, heartY = ts.H * 0.33;
    const aimRad = Math.atan2(heartX - gripX, gripY - heartY);
    ts.pullUX = -Math.sin(aimRad);
    ts.pullUY = Math.cos(aimRad);

    ts.nockProxy.val = ts.REST_NOCK;
    applyNock();

    if (!archeryRef.current || !bowRef.current || !servingRef.current || !arrowRef.current) return;

    gsap.set(archeryRef.current, { rotation: 0, scale: 1, x: 0, y: 0 });
    archeryRef.current.style.left = "0px";
    archeryRef.current.style.top = "0px";
    gsap.set(arrowRef.current, { x: 0, y: 0 });

    const aR = archeryRef.current.getBoundingClientRect();
    const bR = bowRef.current.getBoundingClientRect();
    const sR = servingRef.current.getBoundingClientRect();
    const rR = arrowRef.current.getBoundingClientRect();

    ts.svgScale = bR.width / 460 || 1;
    const gripLX = bR.left - aR.left + 0.5 * bR.width;
    const gripLY = bR.top - aR.top + (240 / 300) * bR.height;
    const nockLX = sR.left - aR.left + 0.5 * sR.width;
    const nockLY = sR.top - aR.top + 0.5 * sR.height;

    ts.arrowBaseX = nockLX - (rR.left - aR.left + 0.5 * rR.width);
    ts.arrowBaseY = nockLY - (rR.top - aR.top + (205 / 220) * rR.height);

    archeryRef.current.style.left = gripX - gripLX + "px";
    archeryRef.current.style.top = gripY - gripLY + "px";

    gsap.set(archeryRef.current, {
      transformOrigin: `${gripLX}px ${gripLY}px`,
      rotation: (aimRad * 180) / Math.PI,
    });
    gsap.set(arrowRef.current, { x: ts.arrowBaseX, y: ts.arrowBaseY });
    ts.maxDraw = Math.min(bR.height * 0.72, ts.H * 0.16, 132);
    ts.curDraw = 0;
  }, []);

  const startBeat = useCallback(() => {
    const ts = treeState.current;
    if (!targetHeartRef.current || !heartGlowRef.current) return;
    gsap.set(targetHeartRef.current, { scale: 1 });
    gsap.set(heartGlowRef.current, { scale: 1, opacity: 0.7 });

    if (ts.beatTL) ts.beatTL.kill();
    ts.beatTL = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });
    ts.beatTL
      .to(targetHeartRef.current, { scale: 1.07, duration: 0.13, ease: "power2.out" }, 0)
      .to(heartGlowRef.current, { scale: 1.15, opacity: 0.9, duration: 0.13, ease: "power2.out" }, 0)
      .to(targetHeartRef.current, { scale: 1.0, duration: 0.2, ease: "power2.in" }, 0.13)
      .to(targetHeartRef.current, { scale: 1.05, duration: 0.12, ease: "power2.out" }, 0.3)
      .to(targetHeartRef.current, { scale: 1.0, duration: 0.5, ease: "power2.inOut" }, 0.42)
      .to(heartGlowRef.current, { scale: 1.0, opacity: 0.7, duration: 0.7, ease: "power2.inOut" }, 0.3);
  }, []);

  const stopBeat = useCallback(() => {
    const ts = treeState.current;
    if (ts.beatTL) {
      ts.beatTL.kill();
      ts.beatTL = null;
    }
    if (targetHeartRef.current) {
      gsap.set(targetHeartRef.current, { scale: 1 });
    }
  }, []);

  const buildScene = useCallback((ctx: CanvasRenderingContext2D) => {
    const ts = treeState.current;
    ts.branches = [];
    ts.hearts = [];
    ts.petals = [];
    ts.rested = [];
    ts.twinkles = [];
    ts.orbs = [];
    ts.floaters = [];

    buildHeartPoly();

    const wide = ts.W / ts.H > 1.2;
    ts.cx = ts.W * (wide ? 0.57 : 0.5);
    ts.cy = ts.H * (wide ? 0.37 : 0.38);
    ts.ry = Math.min(ts.H * (wide ? 0.33 : 0.33), ts.W * 0.34);
    ts.rx = ts.ry * 1.16;
    ts.groundY = ts.H * 0.93;

    ts.bgGrad = ctx.createLinearGradient(0, 0, 0, ts.H);
    ts.bgGrad.addColorStop(0, "#fff3e9");
    ts.bgGrad.addColorStop(0.46, "#ffe7d6");
    ts.bgGrad.addColorStop(0.78, "#fcd9c4");
    ts.bgGrad.addColorStop(1, "#f3c4b5");

    ts.glowGrad = ctx.createRadialGradient(ts.cx, ts.cy, ts.ry * 0.1, ts.cx, ts.cy, ts.ry * 1.55);
    ts.glowGrad.addColorStop(0, "rgba(255,219,170,0.6)");
    ts.glowGrad.addColorStop(0.5, "rgba(255,170,150,0.2)");
    ts.glowGrad.addColorStop(1, "rgba(255,170,150,0)");

    ts.groundGrad = ctx.createRadialGradient(ts.cx, ts.H * 1.02, ts.ry * 0.2, ts.cx, ts.H * 1.02, ts.ry * 1.6);
    ts.groundGrad.addColorStop(0, "rgba(255,205,165,0.5)");
    ts.groundGrad.addColorStop(1, "rgba(255,205,165,0)");

    for (let i = 0; i < 11; i++) {
      ts.orbs.push({
        x: rand(0, ts.W),
        y: rand(0, ts.H),
        r: rand(ts.W * 0.05, ts.W * 0.17),
        vy: rand(-6, -16),
        drift: rand(-0.3, 0.3),
        phase: rand(0, 6.28),
        alpha: rand(0.05, 0.13),
        sprite: pick(ts.BOKEH),
      });
    }

    const FN = wide ? 18 : 15;
    for (let i = 0; i < FN; i++) {
      const depth = Math.random();
      ts.floaters.push({
        x: rand(0, ts.W),
        y: rand(-ts.H * 0.1, ts.H * 1.1),
        depth,
        idx: (Math.random() * BLOSSOM.length) | 0,
        box: lerp(Math.min(ts.W, ts.H) * 0.025, Math.min(ts.W, ts.H) * 0.075, depth),
        vy: lerp(7, 20, depth),
        sway: rand(8, 22),
        phase: rand(0, 6.28),
        rot: rand(-0.4, 0.4),
        vrot: rand(-0.5, 0.5),
        baseA: lerp(0.16, 0.5, depth),
        soft: depth < 0.45,
      });
    }

    const baseX = ts.cx, baseY = ts.H * 1.0;
    const trunkTopY = ts.cy + ts.ry * 0.62;
    const trunkW = Math.max(9, ts.W * 0.024);
    const limbLen = ts.ry * 0.6;
    const insidePx = (x: number, y: number, m = 0.9) =>
      pointInPoly((x - ts.cx) / (ts.rx * m), (ts.cy - y) / (ts.ry * m));

    function addBranch(x: number, y: number, ang: number, len: number, w0: number, depth: number, t0: number) {
      let ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, clipped = false;
      if (!insidePx(ex, ey)) {
        let lo = 0, hi = 1;
        for (let k = 0; k < 12; k++) {
          const mid = (lo + hi) / 2;
          if (insidePx(x + Math.cos(ang) * len * mid, y + Math.sin(ang) * len * mid)) {
            lo = mid;
          } else {
            hi = mid;
          }
        }
        ex = x + Math.cos(ang) * len * lo;
        ey = y + Math.sin(ang) * len * lo;
        clipped = true;
      }
      const mx = (x + ex) / 2, my = (y + ey) / 2;
      const perp = ang + Math.PI / 2;
      const bend = rand(-1, 1) * len * 0.12;
      const w1 = w0 * 0.66;
      ts.branches.push({
        x1: x, y1: y, cx: mx + Math.cos(perp) * bend, cy: my + Math.sin(perp) * bend,
        x2: ex, y2: ey, w0, w1, t0, dur: Math.max(0.14, 0.32 - depth * 0.03),
        depth, grad: barkGrad(ctx, x, y, ex, ey, depth),
      });
      return { ex, ey, w1, clipped };
    }

    function grow(x: number, y: number, ang: number, len: number, w: number, depth: number, t0: number) {
      const r = addBranch(x, y, ang, len, w, depth, t0);
      if (r.clipped || depth >= 6 || len < ts.ry * 0.06) return;
      const childT0 = t0 + (0.32 - depth * 0.03) * 0.6;
      const n = Math.random() < 0.55 ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const spread = 0.6 * (i - (n - 1) / 2) + rand(-0.22, 0.22);
        const lift = -0.06 + rand(-0.05, 0.05);
        grow(r.ex, r.ey, ang + spread + lift, len * rand(0.74, 0.84), r.w1, depth + 1, childT0 + i * 0.03);
      }
    }

    addBranch(baseX, baseY, -Math.PI / 2, baseY - trunkTopY, trunkW, 0, T_DUR.trunkStart);
    if (ts.branches[0]) ts.branches[0].dur = 0.55;
    const limbT0 = T_DUR.trunkStart + 0.36, L = 3;
    for (let i = 0; i < L; i++) {
      const ang = -Math.PI / 2 + 0.62 * (i - (L - 1) / 2) + rand(-0.12, 0.12);
      grow(baseX, trunkTopY, ang, limbLen, trunkW * 0.7, 1, limbT0 + i * 0.05);
    }
    const maxT0 = ts.branches.reduce((m, b) => Math.max(m, b.t0 + b.dur), 0);
    const sc = (T_DUR.branchSpan - T_DUR.trunkStart) / (maxT0 - T_DUR.trunkStart || 1);
    for (const b of ts.branches) b.t0 = T_DUR.trunkStart + (b.t0 - T_DUR.trunkStart) * sc;

    const COUNT = Math.round(clamp((ts.rx * ts.ry) / 56, 250, 440));
    const baseBox = clamp(Math.min(ts.W, ts.H) * 0.115, 30, 74);
    let guard = 0;
    while (ts.hearts.length < COUNT && guard < COUNT * 50) {
      guard++;
      const u = rand(-1.06, 1.06), v = rand(-1.06, 1.06);
      if (!pointInPoly(u, v)) continue;
      const x = ts.cx + u * ts.rx, y = ts.cy - v * ts.ry;
      const d = clamp01(Math.hypot(u, v + 1) / 2.4);
      const t0 = T_DUR.bloomT0 + d * (T_DUR.bloomSpan * 0.82) + rand(0, T_DUR.bloomSpan * 0.18);
      const soft = Math.random() < 0.42;
      ts.hearts.push({
        x, y, idx: (Math.random() * BLOSSOM.length) | 0, soft,
        box: baseBox * (soft ? rand(0.6, 0.85) : rand(0.78, 1.12)),
        rot: rand(-0.55, 0.55), sway: rand(0, 6.28), t0,
      });
    }
    ts.hearts.sort((a, b) => (a.soft === b.soft ? a.y - b.y : a.soft ? -1 : 1));
  }, []);

  const drawSprite = (ctx: CanvasRenderingContext2D, sprite: HTMLCanvasElement, x: number, y: number, size: number, rot: number, alpha: number) => {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, -size * 0.5, -size * 0.47, size, size);
    ctx.restore();
  };

  const drawSceneTree = useCallback((now: number) => {
    const ts = treeState.current;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!ts.treeStartT) {
      ts.treeStartT = now;
      ts.treeLastT = now;
    }
    const t = (now - ts.treeStartT) / 1000;
    const dt = Math.min(0.05, (now - ts.treeLastT) / 1000);
    ts.treeLastT = now;

    // Draw background
    if (ts.bgGrad) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = ts.bgGrad;
      ctx.fillRect(0, 0, ts.W, ts.H);
    }
    if (ts.groundGrad) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 1;
      ctx.fillStyle = ts.groundGrad;
      ctx.fillRect(0, 0, ts.W, ts.H);
      ctx.restore();
    }

    // Glow
    if (ts.glowGrad) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = ts.glowGrad;
      ctx.fillRect(0, 0, ts.W, ts.H);
      ctx.restore();
    }

    // God rays
    const rays = clamp01((t - T_DUR.bloomT0) / T_DUR.bloomSpan);
    if (rays > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.translate(ts.cx, ts.cy);
      for (let i = 0; i < 7; i++) {
        const ang = -Math.PI / 2 + (i - 3) * 0.28 + Math.sin(t * 0.25 + i) * 0.05;
        const len = ts.ry * 1.8;
        const g = ctx.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len);
        g.addColorStop(0, "rgba(255,236,190,0.22)");
        g.addColorStop(1, "rgba(255,200,160,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, len, ang - 0.08, ang + 0.08);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Bokeh & floaters
    for (const o of ts.orbs) {
      o.y += o.vy * dt;
      o.x += Math.sin(t * 0.6 + o.phase) * (o.drift * 20) * dt;
      if (o.y < -o.r) { o.y = ts.H + o.r; o.x = rand(0, ts.W); }
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = o.alpha;
      ctx.drawImage(o.sprite, o.x - o.r, o.y - o.r, o.r * 2, o.r * 2);
      ctx.restore();
    }

    // Branches
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const b of ts.branches) {
      const f = clamp01((t - b.t0) / b.dur);
      if (f <= 0) continue;
      const e = easeOutCubic(f);
      ctx.strokeStyle = b.grad;
      const steps = 12, last = Math.max(1, Math.ceil(steps * e));
      let prev = quad(b, 0);
      for (let i = 1; i <= last; i++) {
        const tt = Math.min(e, i / steps), p = quad(b, tt);
        ctx.lineWidth = lerp(b.w0, b.w1, tt);
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        prev = p;
      }
    }

    // Blooming Blossom Hearts
    const breathe = 1 + Math.sin(t * 0.8) * 0.012;
    for (const h of ts.hearts) {
      const p = clamp01((t - h.t0) / 0.6);
      if (p <= 0) continue;
      const scale = Math.max(0, easeOutBack(p));
      let alpha = clamp01(p * 1.7);
      if (h.soft) alpha *= 0.8;
      const settled = clamp01((t - h.t0 - 0.6) / 0.7);
      const sway = settled * Math.sin(t * 1.5 + h.sway) * (h.box * 0.05);
      const rise = (1 - easeOutCubic(p)) * h.box * 0.45;
      const hx = ts.cx + (h.x - ts.cx) * breathe + sway;
      const hy = ts.cy + (h.y - ts.cy) * breathe - rise;
      const spr = (h.soft ? ts.SPR.soft : ts.SPR.crisp)[h.idx];
      if (spr) {
        drawSprite(ctx, spr, hx, hy, h.box * scale, h.rot + sway * 0.012, alpha);
      }
    }

    // Twinkles
    if (t > T_DUR.bloomT0 + T_DUR.bloomSpan * 0.45 && ts.twinkles.length < 9 && Math.random() < 0.5) {
      const h = ts.hearts[(Math.random() * ts.hearts.length) | 0];
      if (h) {
        ts.twinkles.push({
          x: h.x, y: h.y, size: rand(0.6, 1.3) * (Math.min(ts.W, ts.H) * 0.05),
          age: 0, life: rand(0.7, 1.2), rot: rand(0, 6.28),
        });
      }
    }
    if (ts.SPARKLE) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = ts.twinkles.length - 1; i >= 0; i--) {
        const s = ts.twinkles[i];
        s.age += dt;
        const k = s.age / s.life;
        if (k >= 1) {
          ts.twinkles.splice(i, 1);
          continue;
        }
        const a = Math.sin(k * Math.PI);
        drawSprite(ctx, ts.SPARKLE, s.x, s.y, s.size * (0.6 + 0.4 * a), s.rot + k * 1.2, a);
      }
      ctx.restore();
    }

    // Spawning & Falling Petals
    if (t > T_DUR.petalT0 && now - ts.lastPetal > 150) {
      const h = ts.hearts[(Math.random() * ts.hearts.length) | 0];
      if (h) {
        ts.petals.push({
          x: h.x + rand(-8, 8), y: h.y + rand(-8, 8),
          vy: rand(14, 30), vx: rand(-8, 8), sway: rand(0.6, 1.4),
          phase: rand(0, 6.28), box: h.box * rand(0.34, 0.6),
          idx: h.idx, rot: rand(0, 6.28), vrot: rand(-1.4, 1.4),
          age: 0, land: ts.groundY + rand(-6, ts.H * 0.05),
        });
      }
      ts.lastPetal = now;
    }

    for (let i = ts.petals.length - 1; i >= 0; i--) {
      const p = ts.petals[i];
      p.age += dt;
      p.vy += 8 * dt;
      p.x += (p.vx + Math.sin(t * p.sway + p.phase) * 16) * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.y >= p.land) {
        ts.rested.push({
          x: clamp(p.x, 6, ts.W - 6), y: p.land, box: p.box,
          idx: p.idx, rot: p.rot, a: rand(0.7, 0.95),
        });
        if (ts.rested.length > 90) ts.rested.shift();
        ts.petals.splice(i, 1);
        continue;
      }
      const a = p.age < 0.3 ? p.age / 0.3 : 1;
      const spr = ts.SPR.crisp[p.idx];
      if (spr) drawSprite(ctx, spr, p.x, p.y, p.box, p.rot, a);
    }

    // Rested Petals on ground
    for (const r of ts.rested) {
      const spr = ts.SPR.crisp[r.idx];
      if (spr) drawSprite(ctx, spr, r.x, r.y, r.box, r.rot, r.a);
    }

    // Show hand-lettered wish
    if (wishRef.current) {
      wishRef.current.classList.toggle("is-in", t >= T_DUR.noteStart);
    }

    if (!ts.bdayDone && t >= T_DUR.done) ts.bdayDone = true;
    if (!ts.replayArmed && t >= T_DUR.done + 1.0) {
      ts.replayArmed = true;
      if (replayRef.current) {
        replayRef.current.classList.add("is-shown");
      }
    }

    ts.treeRAF = requestAnimationFrame(drawSceneTree);
  }, []);

  const treeStart = useCallback(() => {
    const ts = treeState.current;
    ts.treeStartT = 0;
    ts.treeLastT = 0;
    ts.lastPetal = 0;
    ts.replayArmed = false;
    ts.bdayDone = false;

    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      if (ctx) buildScene(ctx);
    }

    if (!ts.treeRAF) {
      ts.treeRAF = requestAnimationFrame(drawSceneTree);
    }
  }, [buildScene, drawSceneTree]);

  const treeStop = useCallback(() => {
    const ts = treeState.current;
    if (ts.treeRAF) {
      cancelAnimationFrame(ts.treeRAF);
      ts.treeRAF = 0;
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, ts.W, ts.H);
    }
  }, []);

  const burstHearts = useCallback(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const target = targetRef.current;
    if (!target) return;

    const tRect = target.getBoundingClientRect();
    const hRect = hero.getBoundingClientRect();
    const ox = tRect.left - hRect.left + tRect.width / 2;
    const oy = tRect.top - hRect.top + tRect.height * 0.45;

    const cols = ["#ff6f97", "#ffb14e", "#ff8fae", "#ffd36a", "#e23b67"];
    for (let i = 0; i < 14; i++) {
      const heart = i < 9;
      const el = document.createElement("span");
      const s = heart ? rand(14, 24) : rand(4, 8);
      el.style.cssText = `position:absolute;left:${ox}px;top:${oy}px;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;pointer-events:none;z-index:4;`;
      if (heart) {
        el.innerHTML = `<svg viewBox="0 0 24 24" fill="${pick(cols)}"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
      } else {
        el.style.borderRadius = "50%";
        el.style.background = "radial-gradient(circle,#fff,rgba(255,210,150,0) 70%)";
      }
      hero.appendChild(el);

      const ang = rand(-Math.PI, 0);
      const dist = rand(heart ? 70 : 40, heart ? 190 : 120);
      gsap.to(el, {
        x: Math.cos(ang) * dist,
        y: Math.sin(ang) * dist - rand(10, 50),
        rotation: rand(-120, 120),
        scale: heart ? rand(0.7, 1.2) : rand(0.4, 1),
        duration: rand(0.7, 1.15),
        ease: "power2.out",
      });
      gsap.to(el, {
        opacity: 0,
        duration: 0.5,
        delay: rand(0.35, 0.6),
        ease: "power1.in",
        onComplete: () => el.remove(),
      });
    }
  }, []);

  const shotGeom = useCallback(() => {
    const ts = treeState.current;
    if (!tipRef.current || !targetRef.current) {
      return {
        arrowStartY: 0,
        arrowFlyY: -300,
        drawnNock: 96,
        fallPx: 100,
        fx: 0,
        fy: 0,
        floodScale: 10,
        bloomScale: 10,
      };
    }
    const tipR = tipRef.current.getBoundingClientRect();
    const tRect = targetRef.current.getBoundingClientRect();
    const tipX = tipR.left + tipR.width / 2, tipY = tipR.top + tipR.height / 2;
    const tcx = tRect.left + tRect.width / 2, tcy = tRect.top + tRect.height / 2;
    const flightDist = Math.hypot(tcx - tipX, tcy - tipY);
    const fallPx = Math.min(ts.H * 0.26, ts.H - tcy - tRect.height * 0.4);
    const impactX = tcx, impactY = tcy + fallPx;
    const distC = Math.hypot(Math.max(impactX, ts.W - impactX), Math.max(impactY, ts.H - impactY));
    const reach = Math.hypot(ts.W / 2, ts.H / 2);

    return {
      arrowStartY: ts.arrowBaseY + ts.curDraw,
      arrowFlyY: ts.arrowBaseY + ts.curDraw - flightDist,
      drawnNock: ts.REST_NOCK + ts.curDraw / ts.svgScale,
      fallPx,
      fx: impactX - ts.W / 2,
      fy: impactY - ts.H / 2,
      floodScale: (distC * 1.12) / 70,
      bloomScale: (reach * 1.2) / 30,
    };
  }, []);

  const fire = useCallback(() => {
    const ts = treeState.current;
    if (ts.played) return;
    ts.played = true;
    ts.drawing = false;
    setShowAutoButton(false);
    setIsPlaying(true);
    stopBeat();

    if (romanticAudio) {
      romanticAudio.playCandleBlowPuff();
    }

    const m = shotGeom();

    const t = gsap.timeline({
      paused: false,
      onComplete: () => {
        if (fieldRef.current) gsap.set(fieldRef.current, { autoAlpha: 0 });
        treeStart();
        if (bloomRef.current) {
          gsap.to(bloomRef.current, { autoAlpha: 0, duration: 1.15, ease: "power2.out" });
        }
      },
    });
    ts.filmTL = t;

    // reset
    t.set(targetRef.current, { y: 0, scaleX: 1, scaleY: 1, opacity: 1 })
      .set(arrowRef.current, { opacity: 1, x: ts.arrowBaseX, y: m.arrowStartY, scaleY: 1 })
      .set([floodRef.current, bloomRef.current], { autoAlpha: 0, scale: 0.001, x: 0, y: 0 })
      .set(floodRef.current, { x: m.fx, y: m.fy })
      .set(fieldRef.current, { autoAlpha: 0 })
      .set(".field-blob", { opacity: 0 })
      .set(cameraRef.current, { scale: 1, yPercent: 0 })
      .set(fgridRef.current, { xPercent: 0, yPercent: 0 })
      .set(barTopRef.current, { yPercent: -100 })
      .set(barBotRef.current, { yPercent: 100 })
      .set(kEyebrowRef.current, { opacity: 0, y: 12 })
      .set(kSubRef.current, { opacity: 0, y: 12 })
      .set(".kinetic-char", {
        transformPerspective: 620,
        transformOrigin: "50% 100%",
        yPercent: 135,
        rotationX: -82,
      });

    if (ulineRef.current) {
      const len = ulineRef.current.getTotalLength();
      ulineRef.current.style.strokeDasharray = String(len);
      ulineRef.current.style.strokeDashoffset = String(len);
    }

    // String snaps, arrow flies up into heart
    t.fromTo(
      ts.nockProxy,
      { val: m.drawnNock },
      { val: ts.REST_NOCK, duration: 0.5, ease: "elastic.out(1,0.34)", onUpdate: applyNock },
      0
    )
      .to(arrowRef.current, { y: m.arrowFlyY, duration: 0.26, ease: "power2.in" }, 0)
      .to(arrowRef.current, { scaleY: 1.16, duration: 0.14, ease: "power2.in" }, 0)
      .to(arrowRef.current, { scaleY: 1.0, duration: 0.1, ease: "power1.out" }, 0.16)
      .to(aimRef.current, { opacity: 0, duration: 0.18 }, 0)
      .to([eyebrowRef.current, hintRef.current], { opacity: 0, duration: 0.2, ease: "power1.out" }, 0);

    // Strike
    t.add(burstHearts, 0.26)
      .to(targetRef.current, { x: 7, y: -9, duration: 0.06, ease: "power2.out" }, 0.26)
      .to(targetRef.current, { x: 0, y: 0, duration: 0.32, ease: "power2.out" }, 0.32)
      .to(targetRef.current, { scale: 1.14, duration: 0.06, ease: "power2.out" }, 0.26)
      .to(targetRef.current, { scale: 1.0, duration: 0.26, ease: "power2.inOut" }, 0.32)
      .to(arrowRef.current, { rotation: "+=4", duration: 0.05, yoyo: true, repeat: 4, ease: "sine.inOut" }, 0.27)
      .set(arrowRef.current, { rotation: 0 }, 0.52)
      .to(arrowRef.current, { opacity: 0, duration: 0.16, ease: "power1.out" }, 0.56);

    // Fall & Burst / Flood
    t.to(targetRef.current, { y: m.fallPx, scaleX: 0.84, scaleY: 1.3, duration: 0.34, ease: "power1.in" }, 0.64)
      .to(targetRef.current, { scaleX: 1.4, scaleY: 0.6, duration: 0.07, ease: "power2.out" }, 0.98)
      .set(floodRef.current, { autoAlpha: 1 }, 1.00)
      .fromTo(floodRef.current, { scale: 0.02 }, { scale: m.floodScale, duration: 0.34, ease: "power2.in" }, 1.00)
      .to(targetRef.current, { opacity: 0, duration: 0.12, ease: "power1.out" }, 1.06);

    // Seam field
    t.set(fieldRef.current, { autoAlpha: 1 }, 1.32)
      .set(heroRef.current, { autoAlpha: 0 }, 1.33)
      .to(".field-blob", { opacity: 1, duration: 0.6, ease: "power2.out" }, 1.34)
      .set(floodRef.current, { autoAlpha: 0 }, 1.36);

    // Camera Push
    t.fromTo(cameraRef.current, { scale: 1.0, yPercent: 0 }, { scale: 1.07, yPercent: -1.3, duration: 2.6, ease: "none" }, 1.38)
      .fromTo(fgridRef.current, { xPercent: 0, yPercent: 0 }, { xPercent: -1.5, yPercent: -1.0, duration: 2.6, ease: "none" }, 1.38);

    // Cinema bars
    t.to(barTopRef.current, { yPercent: 0, duration: 0.6, ease: "power2.out" }, 1.5)
      .to(barBotRef.current, { yPercent: 0, duration: 0.6, ease: "power2.out" }, 1.5);

    // Kinetic wish
    t.to(kEyebrowRef.current, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 1.54)
      .to(ts.line1Chars, { yPercent: 0, rotationX: 0, duration: 0.55, ease: "power3.out", stagger: 0.033 }, 1.68)
      .to(ts.line2Chars, { yPercent: 0, rotationX: 0, duration: 0.55, ease: "power3.out", stagger: 0.033 }, 2.06);

    if (ulineRef.current) {
      const len = ulineRef.current.getTotalLength();
      t.to(ulineRef.current, { strokeDashoffset: 0, duration: 0.45, ease: "power2.inOut" }, 2.54);
    }

    t.to(kSubRef.current, { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }, 2.74);

    // Handoff bloom
    t.to(barTopRef.current, { yPercent: -100, duration: 0.5, ease: "power2.in" }, 3.32)
      .to(barBotRef.current, { yPercent: 100, duration: 0.5, ease: "power2.in" }, 3.32)
      .set(bloomRef.current, { autoAlpha: 1 }, 3.42)
      .fromTo(bloomRef.current, { scale: 0.02 }, { scale: m.bloomScale, duration: 0.58, ease: "power2.in" }, 3.42);
  }, [shotGeom, burstHearts, treeStart, stopBeat]);

  const autoFire = useCallback(() => {
    const ts = treeState.current;
    if (ts.played) return;
    gsap.to(
      { d: ts.curDraw },
      {
        d: ts.maxDraw * 0.94,
        duration: 0.62,
        ease: "power2.inOut",
        onUpdate() {
          setDraw((this.targets()[0] as any).d);
        },
        onComplete: () => {
          gsap.delayedCall(0.16, fire);
        },
      }
    );
  }, [fire, setDraw]);

  const resetAll = useCallback(() => {
    const ts = treeState.current;
    treeStop();
    if (wishRef.current) wishRef.current.classList.remove("is-in");
    ts.bdayDone = false;
    ts.replayArmed = false;
    if (replayRef.current) replayRef.current.classList.remove("is-shown");
    if (ts.filmTL) ts.filmTL.pause(0);
    if (floodRef.current) gsap.set(floodRef.current, { autoAlpha: 0 });
    if (bloomRef.current) gsap.set(bloomRef.current, { autoAlpha: 0 });
    if (fieldRef.current) gsap.set(fieldRef.current, { autoAlpha: 0 });
    if (arrowRef.current) gsap.set(arrowRef.current, { opacity: 1, scaleY: 1 });
    ts.played = false;
    setIsPlaying(false);
    setShowAutoButton(true);

    if (heroRef.current) gsap.set(heroRef.current, { autoAlpha: 1 });
    refreshRig();
    setDraw(0);
    if (eyebrowRef.current && hintRef.current) gsap.set([eyebrowRef.current, hintRef.current], { opacity: 0, y: 14 });
    if (targetRef.current) gsap.set(targetRef.current, { opacity: 0, y: 10, scaleX: 0.9, scaleY: 0.9 });
    if (archeryRef.current) gsap.set(archeryRef.current, { opacity: 0, scale: 0.85 });
    if (heartGlowRef.current) gsap.set(heartGlowRef.current, { opacity: 0, scale: 1 });

    const tl = gsap.timeline({ onComplete: startBeat });
    tl.to(targetRef.current, { opacity: 1, y: 0, scaleX: 1, scaleY: 1, duration: 0.8, ease: "power3.out" }, 0.1)
      .to(heartGlowRef.current, { opacity: 0.7, duration: 0.8, ease: "power2.out" }, 0.2)
      .to(archeryRef.current, { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }, 0.28)
      .to(eyebrowRef.current, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0.4)
      .to(hintRef.current, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0.7);
  }, [treeStop, refreshRig, setDraw, startBeat]);

  // Main Mount & Event Setup
  useEffect(() => {
    const ts = treeState.current;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Build sprites
    ts.SPR = {
      crisp: BLOSSOM.map((b) => makeBlossom(b, false)),
      soft: BLOSSOM.map((b) => makeBlossom(b, true)),
    };
    ts.BOKEH = [makeBokeh("255,224,188"), makeBokeh("255,196,214"), makeBokeh("255,238,210")];
    ts.SPARKLE = makeSparkle();

    // Sizing
    const resize = () => {
      ts.dpr = Math.min(window.devicePixelRatio || 1, 2);
      ts.W = container.clientWidth || 800;
      ts.H = container.clientHeight || 600;
      canvas.width = Math.round(ts.W * ts.dpr);
      canvas.height = Math.round(ts.H * ts.dpr);
      ctx.setTransform(ts.dpr, 0, 0, ts.dpr, 0, 0);
      buildScene(ctx);
      refreshRig();
    };

    resize();
    window.addEventListener("resize", resize);

    // Drifting motes
    if (motesRef.current) {
      motesRef.current.innerHTML = "";
      for (let i = 0; i < 12; i++) {
        const m = document.createElement("span");
        m.className = "mote";
        const s = rand(4, 12);
        m.style.width = m.style.height = `${s}px`;
        m.style.left = `${rand(4, 96)}%`;
        m.style.top = `${rand(10, 96)}%`;
        motesRef.current.appendChild(m);
        gsap.set(m, { opacity: rand(0.25, 0.7) });
        gsap.to(m, {
          y: -rand(40, 140),
          x: rand(-30, 30),
          duration: rand(7, 14),
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: -rand(0, 8),
        });
      }
    }

    // Split headline words for kinetic animation
    const wLine1 = document.getElementById("cupid-wLine1");
    const wLine2 = document.getElementById("cupid-wLine2");
    if (wLine1 && wLine2) {
      const splitWord = (el: HTMLElement) => {
        const chars = [...el.textContent!];
        el.textContent = "";
        return chars.map((c) => {
          const s = document.createElement("span");
          s.className = "kinetic-char";
          s.textContent = c === " " ? "\u00A0" : c;
          el.appendChild(s);
          return s;
        });
      };
      ts.line1Chars = splitWord(wLine1);
      ts.line2Chars = splitWord(wLine2);
    }

    // Archery pointer events
    const archery = archeryRef.current;
    const onPointerDown = (e: PointerEvent) => {
      if (ts.played) return;
      ts.drawing = true;
      try {
        archery?.setPointerCapture(e.pointerId);
      } catch (_) {}
      ts.startPX = e.clientX;
      ts.startPY = e.clientY;
      ts.startDraw = ts.curDraw;
      e.preventDefault();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!ts.drawing) return;
      const proj = (e.clientX - ts.startPX) * ts.pullUX + (e.clientY - ts.startPY) * ts.pullUY;
      setDraw(ts.startDraw + proj);
    };

    const endDraw = () => {
      if (!ts.drawing) return;
      ts.drawing = false;
      if (ts.curDraw > ts.maxDraw * 0.24) {
        fire();
      } else {
        const from = ts.curDraw;
        gsap.to(
          { d: from },
          {
            d: 0,
            duration: 0.55,
            ease: "elastic.out(1,0.4)",
            onUpdate() {
              setDraw((this.targets()[0] as any).d);
            },
          }
        );
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (ts.played) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        autoFire();
      }
    };

    if (archery) {
      archery.addEventListener("pointerdown", onPointerDown);
      archery.addEventListener("pointermove", onPointerMove);
      archery.addEventListener("pointerup", endDraw);
      archery.addEventListener("pointercancel", endDraw);
      archery.addEventListener("keydown", onKeyDown);
    }

    // Initial enter animation
    if (heroRef.current) gsap.set(heroRef.current, { autoAlpha: 1 });
    refreshRig();
    setDraw(0);
    if (eyebrowRef.current && hintRef.current) gsap.set([eyebrowRef.current, hintRef.current], { opacity: 0, y: 14 });
    if (targetRef.current) gsap.set(targetRef.current, { opacity: 0, y: 10, scaleX: 0.9, scaleY: 0.9 });
    if (archeryRef.current) gsap.set(archeryRef.current, { opacity: 0, scale: 0.85 });
    if (heartGlowRef.current) gsap.set(heartGlowRef.current, { opacity: 0, scale: 1 });

    const enterTL = gsap.timeline({ onComplete: startBeat });
    enterTL
      .to(targetRef.current, { opacity: 1, y: 0, scaleX: 1, scaleY: 1, duration: 0.8, ease: "power3.out" }, 0.1)
      .to(heartGlowRef.current, { opacity: 0.7, duration: 0.8, ease: "power2.out" }, 0.2)
      .to(archeryRef.current, { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }, 0.28)
      .to(eyebrowRef.current, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0.4)
      .to(hintRef.current, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0.7);

    setIsReady(true);

    return () => {
      window.removeEventListener("resize", resize);
      if (archery) {
        archery.removeEventListener("pointerdown", onPointerDown);
        archery.removeEventListener("pointermove", onPointerMove);
        archery.removeEventListener("pointerup", endDraw);
        archery.removeEventListener("pointercancel", endDraw);
        archery.removeEventListener("keydown", onKeyDown);
      }
      treeStop();
      stopBeat();
      if (ts.filmTL) ts.filmTL.kill();
    };
  }, [buildScene, refreshRig, setDraw, startBeat, stopBeat, fire, autoFire, treeStop]);

  return (
    <div
      ref={containerRef}
      className={`cupid-tree-container ${isModal ? "fixed inset-0 z-50 h-screen w-screen" : "relative h-[650px] sm:h-[750px] w-full rounded-3xl border border-[#C6A56A]/40 shadow-2xl"}`}
      role="region"
      aria-label="Cupid's Bow and Blooming Tree Film for Subhana"
    >
      {/* Canvas for Act 4 Blooming Heart Tree */}
      <canvas
        ref={canvasRef}
        className="tree-canvas"
        aria-label="A blossom tree blooms into a heart of lit petals for Subhana"
      />

      {/* ACT 1: The Invitation */}
      <section ref={heroRef} className="hero-layer" aria-label="Draw the bow to open your card">
        <div className="hero-bg" aria-hidden="true" />
        <div ref={motesRef} className="hero-motes" aria-hidden="true" />

        <p ref={eyebrowRef} className="hero-eyebrow">
          a little film for Subhana...
        </p>

        {/* The Target Heart */}
        <div className="target-wrap" aria-hidden="true">
          <div ref={targetRef} className="target-el">
            <span ref={heartGlowRef} className="heart-glow" aria-hidden="true" />
            <span ref={targetHeartRef} className="target-heart">
              <svg className="heart-svg" viewBox="0 0 100 92" aria-hidden="true">
                <defs>
                  <radialGradient id="cupid-hg" cx="38%" cy="30%" r="80%">
                    <stop offset="0%" stopColor="#ffd9e4" />
                    <stop offset="42%" stopColor="#ff6f97" />
                    <stop offset="82%" stopColor="#d81e57" />
                    <stop offset="100%" stopColor="#9d0f3e" />
                  </radialGradient>
                  <linearGradient id="cupid-hsheen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(255,255,255,.85)" />
                    <stop offset="34%" stopColor="rgba(255,255,255,0)" />
                  </linearGradient>
                </defs>
                <path
                  d="M50 86.5C26 68 10.5 53.6 10.5 34.6 10.5 20.4 21 11 33.2 11c8.6 0 14.2 4.7 16.8 11.4C52.6 15.7 58.2 11 66.8 11 79 11 89.5 20.4 89.5 34.6 89.5 53.6 74 68 50 86.5Z"
                  fill="url(#cupid-hg)"
                />
                <path
                  d="M50 86.5C26 68 10.5 53.6 10.5 34.6 10.5 20.4 21 11 33.2 11c8.6 0 14.2 4.7 16.8 11.4C52.6 15.7 58.2 11 66.8 11 79 11 89.5 20.4 89.5 34.6 89.5 53.6 74 68 50 86.5Z"
                  fill="url(#cupid-hsheen)"
                  opacity=".7"
                />
                <ellipse cx="34" cy="30" rx="8.5" ry="5.4" fill="#fff" opacity=".72" style={{ mixBlendMode: "screen" }} />
              </svg>
            </span>
          </div>
        </div>

        {/* The Bow & Arrow Rig */}
        <div
          ref={archeryRef}
          className="archery-rig"
          role="button"
          tabIndex={0}
          aria-label="Draw Cupid's bow and release to send the golden arrow to the heart"
        >
          {/* Aim Line */}
          <div ref={aimRef} className="aim-line" aria-hidden="true" />

          {/* Bow SVG */}
          <svg ref={bowRef} className="bow-svg" viewBox="0 0 460 300" aria-hidden="true">
            <defs>
              <linearGradient id="cupid-limb" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#4a2a1a" />
                <stop offset="18%" stopColor="#6b3f24" />
                <stop offset="50%" stopColor="#8a5127" />
                <stop offset="82%" stopColor="#6b3f24" />
                <stop offset="100%" stopColor="#4a2a1a" />
              </linearGradient>
              <linearGradient id="cupid-limbHi" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,214,160,.8)" />
                <stop offset="100%" stopColor="rgba(255,214,160,0)" />
              </linearGradient>
              <linearGradient id="cupid-grip" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2a1a10" />
                <stop offset="50%" stopColor="#5a3822" />
                <stop offset="100%" stopColor="#2a1a10" />
              </linearGradient>
            </defs>
            <path
              d="M34 96 C 118 168, 168 240, 230 252 C 292 240, 342 168, 426 96"
              fill="none"
              stroke="url(#cupid-limb)"
              strokeWidth="13"
              strokeLinecap="round"
            />
            <path
              d="M34 96 C 118 168, 168 240, 230 252 C 292 240, 342 168, 426 96"
              fill="none"
              stroke="url(#cupid-limbHi)"
              strokeWidth="3"
              strokeLinecap="round"
              opacity=".7"
            />
            <path d="M34 96 C 22 82, 26 70, 40 66" fill="none" stroke="url(#cupid-limb)" strokeWidth="8" strokeLinecap="round" />
            <path d="M426 96 C 438 82, 434 70, 420 66" fill="none" stroke="url(#cupid-limb)" strokeWidth="8" strokeLinecap="round" />
            <rect x="216" y="206" width="28" height="70" rx="9" fill="url(#cupid-grip)" />
            <path d="M219 220h22 M219 236h22 M219 252h22" stroke="rgba(0,0,0,.35)" strokeWidth="2" />
            <line ref={strLRef} x1="40" y1="70" x2="230" y2="96" stroke="#9a8068" strokeWidth="2.2" strokeLinecap="round" />
            <line ref={strRRef} x1="420" y1="70" x2="230" y2="96" stroke="#9a8068" strokeWidth="2.2" strokeLinecap="round" />
            <circle ref={servingRef} cx="230" cy="96" r="4.5" fill="#6f5137" />
          </svg>

          {/* Golden Heart Arrow */}
          <svg ref={arrowRef} className="arrow-svg" viewBox="0 0 64 220" aria-hidden="true">
            <defs>
              <linearGradient id="cupid-shaft" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#4a2c14" />
                <stop offset="50%" stopColor="#8a5a2c" />
                <stop offset="100%" stopColor="#3e2410" />
              </linearGradient>
              <linearGradient id="cupid-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffe38c" />
                <stop offset="45%" stopColor="#f4a626" />
                <stop offset="100%" stopColor="#a85f0e" />
              </linearGradient>
              <linearGradient id="cupid-feath" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff7f9c" />
                <stop offset="50%" stopColor="#e6396a" />
                <stop offset="100%" stopColor="#a8154a" />
              </linearGradient>
              <linearGradient id="cupid-wing" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#ffe0c4" />
              </linearGradient>
            </defs>
            <rect x="29.4" y="30" width="5.2" height="168" rx="2.6" fill="url(#cupid-shaft)" />
            <g className="arrow-wings">
              <path className="wing-left" d="M31 30 C 10 16, 2 20, 4 34 C 12 30, 20 32, 31 40 Z" fill="url(#cupid-wing)" stroke="rgba(196,132,58,.72)" strokeWidth="1.2" />
              <path className="wing-right" d="M33 30 C 54 16, 62 20, 60 34 C 52 30, 44 32, 33 40 Z" fill="url(#cupid-wing)" stroke="rgba(196,132,58,.72)" strokeWidth="1.2" />
            </g>
            <path
              d="M32 12 C 30 7, 22 6.5, 21.5 13 C 21 18, 27 22, 32 27 C 37 22, 43 18, 42.5 13 C 42 6.5, 34 7, 32 12 Z"
              fill="url(#cupid-gold)"
              stroke="#a5701a"
              strokeWidth=".8"
            />
            <ellipse cx="27" cy="13" rx="2.6" ry="1.7" fill="#fff" opacity=".8" style={{ mixBlendMode: "screen" }} />
            <g>
              <path d="M32 150 C 16 156, 10 178, 15 200 C 24 194, 30 184, 32 176 Z" fill="url(#cupid-feath)" />
              <path d="M32 150 C 48 156, 54 178, 49 200 C 40 194, 34 184, 32 176 Z" fill="url(#cupid-feath)" opacity=".92" />
            </g>
            <path d="M29 200 L32 205 L35 200" fill="none" stroke="#c9a25a" strokeWidth="2" strokeLinecap="round" />
            <circle ref={tipRef} cx="32" cy="9" r="0.6" fill="none" />
          </svg>
        </div>

        <p ref={hintRef} className="hero-hint">
          pull string &amp; release to fire
        </p>

        {/* Instant Touch Trigger / Auto Fire */}
        {showAutoButton && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
            <button
              onClick={autoFire}
              className="inline-flex items-center gap-2 rounded-full border border-[#C6A56A]/60 bg-[#15060E]/90 px-5 py-2 text-xs font-serif text-[#F4EDE1] shadow-xl backdrop-blur-md transition-all hover:bg-[#461426] hover:scale-105 active:scale-95"
            >
              <Send className="h-3.5 w-3.5 text-[#C6A56A]" />
              <span>Tap to Shoot Cupid&apos;s Arrow</span>
            </button>
          </div>
        )}
      </section>

      {/* ACT 2: The Flood */}
      <div ref={floodRef} className="flood-disc" aria-hidden="true" />

      {/* ACT 3: The Kinetic Wish */}
      <div ref={fieldRef} className="field-layer" aria-hidden="true">
        <div className="field-blob blob-1" />
        <div className="field-blob blob-2" />
        <div className="field-blob blob-3" />
        <div ref={fgridRef} className="field-grid" />
        <div className="field-vignette" />

        <div ref={cameraRef} className="field-camera">
          <p ref={kEyebrowRef} className="kinetic-eyebrow">
            make a wish, Subhana&hellip;
          </p>
          <h2 className="kinetic-headline">
            <span className="block">
              <span className="kinetic-mask">
                <span id="cupid-wLine1" className="kinetic-word">
                  Happy
                </span>
              </span>
            </span>
            <span className="block">
              <span className="kinetic-mask">
                <span id="cupid-wLine2" className="kinetic-word">
                  Birthday
                </span>
              </span>
            </span>
          </h2>
          <svg className="underline-svg" viewBox="0 0 300 26" fill="none" aria-hidden="true">
            <path
              ref={ulineRef}
              d="M8 16C56 7 132 4 178 6c30 1 78 5 114 12-40 3-108 4-176 3"
              stroke="currentColor"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p ref={kSubRef} className="kinetic-sub">
            to the girl who makes my world whole — Tanvir ❤️
          </p>
        </div>

        <div ref={barTopRef} className="cinema-bar bar-top" />
        <div ref={barBotRef} className="cinema-bar bar-bot" />
      </div>

      {/* Handoff Bloom */}
      <div ref={bloomRef} className="bloom-burst" aria-hidden="true" />

      {/* ACT 4: Hand-Lettered Wish Over Tree */}
      <div ref={wishRef} className="wish-overlay" aria-hidden="true">
        <p className="wish-eyebrow">for my beloved Subhana&hellip;</p>
        <div className="relative inline-block">
          <h1 className="wish-hero">Happy Birthday</h1>
        </div>
        <span className="wish-rule" />
        <p className="wish-sub">here&rsquo;s to a year that blooms with endless love</p>
      </div>

      {/* Replay Button */}
      <button
        ref={replayRef}
        onClick={resetAll}
        className="replay-button"
        type="button"
        aria-label="Replay Cupid Film"
      >
        <RefreshCcw className="h-3.5 w-3.5" />
        <span>Replay Film</span>
      </button>

      {/* Close button if in modal mode */}
      {isModal && onClose && (
        <button
          onClick={onClose}
          className="absolute top-5 right-5 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A56A]/60 bg-[#15060E]/80 text-[#F4EDE1] shadow-2xl backdrop-blur-md transition-colors hover:bg-[#461426]"
          aria-label="Close interactive film"
        >
          ✕
        </button>
      )}

      {/* Lens Grade Vignette */}
      <div className="lens-grade" aria-hidden="true">
        <div className="lens-vignette" />
        <div className="lens-grain" />
      </div>
    </div>
  );
}