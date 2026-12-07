"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type LedMode = "text" | "clock" | "beat" | "speed";
export type ClockFace = "analog" | "digital";

export interface LedSpinnerProProps {
  /** Message drawn in the air in Text mode. Up to 16 characters. */
  text?: string;
  /** Mode at the start. */
  defaultMode?: LedMode;
  /** Clock face at the start. */
  defaultFace?: ClockFace;
  /** Show the text box so visitors can type their own message. */
  editable?: boolean;
  /** Start with the motor running, so it spins without a flick. Ignored when the visitor prefers reduced motion. */
  autoMotor?: boolean;
  /** Height of the 3D stage in px. */
  height?: number;
  /** Hum, ticks and the lofi beat (Web Audio). The beat only plays in Beat mode. */
  sound?: boolean;
  /** RPM where the speed mode turns red and throws sparks. */
  overdriveRpm?: number;
  /** Called when the visitor changes mode. */
  onModeChange?: (mode: LedMode) => void;
  /** Called about 4 times a second with the current RPM. */
  onSpeedChange?: (rpm: number) => void;
  className?: string;
}

const MODES: { id: LedMode; label: string }[] = [
  { id: "text", label: "Text" },
  { id: "clock", label: "Clock" },
  { id: "beat", label: "Beat" },
  { id: "speed", label: "Speed" },
];
const NDOT = 44;
const BAR_HUE = [0.58, 0.83, 0.08, 0.45];
const FONT = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SFMono-Regular", Menlo, monospace';
const rpmOf = (w: number) => Math.round((Math.abs(w) / (Math.PI * 2)) * 60);

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Outline of an N-lobe spinner: lobe arcs joined by concave fillet arcs, with bearing holes. */
function spinnerShape(N: number, L: number, rO: number, rI: number, rc: number) {
  const h = Math.PI / N;
  const rf = Math.max(0.5, L * Math.sin(h) - rO + 0.3);
  const d = L * Math.cos(h) + Math.sqrt(Math.max(0, (rO + rf) ** 2 - (L * Math.sin(h)) ** 2));
  const C = (i: number): [number, number] => {
    const a = (i / N) * Math.PI * 2 + Math.PI / 2;
    return [Math.cos(a) * L, Math.sin(a) * L];
  };
  const F = (i: number): [number, number] => {
    const a = (i / N) * Math.PI * 2 + Math.PI / 2 + h;
    return [Math.cos(a) * d, Math.sin(a) * d];
  };
  const ang = (p: number[], q: number[]) => Math.atan2(q[1] - p[1], q[0] - p[0]);
  const s = new THREE.Shape();
  for (let i = 0; i < N; i++) {
    const c = C(i), fp = F((i - 1 + N) % N), fn = F(i), cn = C((i + 1) % N);
    const a0 = ang(c, fp), a1 = ang(c, fn);
    if (i === 0) s.moveTo(c[0] + Math.cos(a0) * rO, c[1] + Math.sin(a0) * rO);
    s.absarc(c[0], c[1], rO, a0, a1, false);
    s.absarc(fn[0], fn[1], rf, ang(fn, c), ang(fn, cn), true);
  }
  for (let i = 0; i < N; i++) {
    const c = C(i);
    const p = new THREE.Path();
    p.absarc(c[0], c[1], rI, 0, Math.PI * 2, true);
    s.holes.push(p);
  }
  const p = new THREE.Path();
  p.absarc(0, 0, rc, 0, Math.PI * 2, true);
  s.holes.push(p);
  return { shape: s, centers: [...Array(N)].map((_, i) => C(i)) };
}

/** Tiny lofi drum machine + chords, with an analyser for the equalizer. */
class BeatEngine {
  ac: AudioContext;
  bus: GainNode;
  an: AnalyserNode;
  fd = new Uint8Array(128);
  on = false;
  step = 0;
  bar = 0;
  next = 0;
  timer: ReturnType<typeof setInterval> | null = null;
  timeouts: ReturnType<typeof setTimeout>[] = [];
  onKick: (bar: number) => void = () => {};
  constructor(ac: AudioContext, out: AudioNode) {
    this.ac = ac;
    this.bus = ac.createGain();
    this.bus.gain.value = 0.8;
    this.an = ac.createAnalyser();
    this.an.fftSize = 256;
    this.bus.connect(this.an);
    this.an.connect(out);
  }
  play() {
    if (this.on) return;
    this.on = true;
    this.step = 0;
    this.next = this.ac.currentTime + 0.05;
    this.timer = setInterval(() => this.sched(), 25);
  }
  stop() {
    this.on = false;
    if (this.timer) clearInterval(this.timer);
    this.timeouts.forEach(clearTimeout);
    this.timeouts = [];
  }
  private sched() {
    const spb = 60 / 86 / 4;
    while (this.next < this.ac.currentTime + 0.12) {
      this.hit(this.step, this.next);
      this.next += spb;
      this.step = (this.step + 1) % 16;
      if (this.step === 0) this.bar = (this.bar + 1) % 4;
    }
  }
  private noise(t: number, dur: number, type: BiquadFilterType, freq: number, vol: number, pow: number) {
    const a = this.ac, n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, pow);
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = a.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(this.bus);
    src.start(t);
  }
  private hit(s: number, t: number) {
    const a = this.ac;
    if (s === 0 || s === 7 || s === 10) {
      const o = a.createOscillator(), g = a.createGain();
      o.frequency.setValueAtTime(130, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      o.connect(g).connect(this.bus);
      o.start(t);
      o.stop(t + 0.4);
      const bar = this.bar;
      this.timeouts.push(setTimeout(() => this.onKick(bar), Math.max(0, (t - a.currentTime) * 1000)));
    }
    if (s === 4 || s === 12) this.noise(t, 0.2, "bandpass", 1800, 0.5, 3);
    if (s % 2 === 0) this.noise(t, 0.04, "highpass", 7000, s % 4 ? 0.06 : 0.12, 1);
    if (s === 0) {
      const chords = [[349, 440, 523, 659], [330, 392, 494, 587], [294, 349, 440, 523], [262, 330, 392, 494]][this.bar];
      chords.forEach((fq) => {
        const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
        o.type = "triangle";
        o.frequency.value = fq / 2;
        f.type = "lowpass";
        f.frequency.value = 900;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.05, t + 0.3);
        g.gain.linearRampToValueAtTime(0, t + 2.7);
        o.connect(f).connect(g).connect(this.bus);
        o.start(t);
        o.stop(t + 2.8);
      });
    }
  }
}

function fitText(g: CanvasRenderingContext2D, N: number, txt: string, max: number) {
  let fs = max;
  g.font = `800 ${fs}px ${FONT}`;
  while (g.measureText(txt).width > N * 0.82 && fs > 9) {
    fs--;
    g.font = `800 ${fs}px ${FONT}`;
  }
  return fs;
}

export default function LedSpinnerPro({
  text = "LOFI STACK",
  defaultMode = "text",
  defaultFace = "analog",
  editable = true,
  autoMotor = false,
  height = 380,
  sound = true,
  overdriveRpm = 450,
  onModeChange,
  onSpeedChange,
  className = "",
}: LedSpinnerProProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<LedMode>(defaultMode);
  const [face, setFace] = useState<ClockFace>(defaultFace);
  const [msg, setMsg] = useState(text.slice(0, 16));
  const [motor, setMotor] = useState(false);
  const [hud, setHud] = useState("0 RPM");
  const [failed, setFailed] = useState(false);

  // live values read by the render loop
  const live = useRef({ mode, face, msg, motor, sound, overdriveRpm, kick: 0, flick: 0, onSpeedChange });
  live.current.mode = mode;
  live.current.face = face;
  live.current.msg = msg;
  live.current.motor = motor;
  live.current.sound = sound;
  live.current.overdriveRpm = overdriveRpm;
  live.current.onSpeedChange = onSpeedChange;

  useEffect(() => setMsg(text.slice(0, 16)), [text]);
  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (autoMotor && !reduce) setMotor(true);
  }, [autoMotor]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    const cv = renderer.domElement;
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab";
    el.prepend(cv);

    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    const envRT = pm.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    const camera = new THREE.PerspectiveCamera(33, 1, 0.05, 100);
    camera.position.set(0, 5, 3.1);
    camera.lookAt(0, 0, 0.15);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x222222, 0.12));
    const key = new THREE.DirectionalLight(0xffffff, 0.35);
    key.position.set(2, 6, 2);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -2.5, bottom: -2.5, right: 2.5, top: 2.5 });
    scene.add(key);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x0c0c12, roughness: 0.32, metalness: 0.3 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.32;
    floor.receiveShadow = true;
    scene.add(floor);

    // spinner body
    const steel = new THREE.MeshStandardMaterial({ color: 0xe6e8ea, metalness: 1, roughness: 0.12 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: 0x3a3c40, metalness: 1, roughness: 0.3 });
    const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x151518, metalness: 0.6, roughness: 0.35, clearcoat: 0.8 });
    const spin = new THREE.Group();
    const hub = new THREE.Group();
    const S = 0.85;
    spin.scale.setScalar(S);
    hub.scale.setScalar(S);
    scene.add(spin, hub);
    const { shape, centers } = spinnerShape(3, 1.05, 0.52, 0.33, 0.42);
    const body = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5, curveSegments: 48 }),
      bodyMat,
    );
    body.rotation.x = -Math.PI / 2;
    body.position.y = -0.11;
    spin.add(body);
    const bearing = (x: number, z: number, r: number, balls: boolean) => {
      const b = new THREE.Group();
      b.position.set(x, 0, z);
      b.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.3, 48, 1, true), steel));
      const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.45, r, 48), darkSteel);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.15;
      b.add(ring);
      const r2 = ring.clone();
      r2.rotation.x = Math.PI / 2;
      r2.position.y = -0.15;
      b.add(r2);
      b.add(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, 0.3, 32), steel));
      if (balls)
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const ball = new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 12, 8), steel);
          ball.position.set(Math.cos(a) * r * 0.72, 0.15, Math.sin(a) * r * 0.72);
          b.add(ball);
        }
      spin.add(b);
    };
    centers.forEach(([x, y]) => bearing(x, -y, 0.33, false));
    bearing(0, 0, 0.42, true);
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.12, 48), bodyMat);
    capT.position.y = 0.24;
    const capB = capT.clone();
    capB.position.y = -0.24;
    hub.add(capT, capB);
    [spin, hub].forEach((g) => g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } }));

    // LEDs, trails and their light on the floor
    const glowTex = canvasTex(64, 64, (g) => {
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "#fff");
      gr.addColorStop(0.25, "rgba(255,255,255,.8)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
    });
    const leds = centers.map(([x, y]) => [x * S * 1.42, -y * S * 1.42]);
    const T = 70, n = leds.length * T, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const pmat = new THREE.PointsMaterial({ size: 0.22, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    scene.add(new THREE.Points(geo, pmat));
    const ledMeshes = leds.map(() => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      scene.add(m);
      return m;
    });
    const lights = leds.map(() => {
      const l = new THREE.PointLight(0xffffff, 0, 3.2, 1.6);
      scene.add(l);
      return l;
    });

    // POV dot-matrix disc
    const src = document.createElement("canvas");
    src.width = src.height = NDOT;
    const sg = src.getContext("2d", { willReadFrequently: true })!;
    const dotTex = canvasTex(512, 512, () => {});
    const dg = (dotTex.image as HTMLCanvasElement).getContext("2d")!;
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(1.36, 96),
      new THREE.MeshBasicMaterial({ map: dotTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.31;
    scene.add(disc);

    // sparks for overdrive
    const MAXS = 300, sp = new Float32Array(MAXS * 3), sl = new Float32Array(MAXS), sv = [...Array(MAXS)].map(() => new THREE.Vector3());
    for (let i = 0; i < MAXS; i++) sp[i * 3 + 1] = -10;
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    const smat = new THREE.PointsMaterial({ size: 0.09, map: glowTex, color: 0xffb347, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    scene.add(new THREE.Points(sgeo, smat));
    let si = 0;

    // audio (created on first gesture)
    let ac: AudioContext | null = null, osc: OscillatorNode | null = null, humGain: GainNode | null = null, beat: BeatEngine | null = null, bar = 0;
    const audio = () => {
      if (!live.current.sound) return null;
      if (!ac) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        ac = new AC();
        osc = ac.createOscillator();
        osc.type = "sawtooth";
        const f = ac.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = 500;
        humGain = ac.createGain();
        humGain.gain.value = 0;
        osc.connect(f).connect(humGain).connect(ac.destination);
        osc.start();
        beat = new BeatEngine(ac, ac.destination);
        beat.onKick = (b) => { bar = b; live.current.kick = 1; };
      }
      if (ac.state === "suspended") ac.resume();
      return ac;
    };

    // physics + input
    let w = 0, drag: { lx: number; t: number } | null = null;
    const down = (e: PointerEvent) => {
      drag = { lx: e.clientX, t: performance.now() };
      cv.setPointerCapture(e.pointerId);
      cv.style.cursor = "grabbing";
      audio();
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const now = performance.now(), dx = e.clientX - drag.lx, dtm = Math.max(now - drag.t, 1);
      w = Math.max(-95, Math.min(95, w - (dx / dtm) * 4));
      drag.lx = e.clientX;
      drag.t = now;
    };
    const up = () => { drag = null; cv.style.cursor = "grab"; };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);

    const speedHue = () => Math.max(0, 0.33 - Math.min(1, rpmOf(w) / live.current.overdriveRpm) * 0.33);
    const c = new THREE.Color();
    const color = (li: number, a: number, t: number) => {
      const m = live.current.mode;
      if (m === "text") return c.setHSL((((a / (Math.PI * 2)) % 1) + 1 + t * 0.05) % 1, 1, 0.55);
      if (m === "clock") return c.setHSL(0.09, 1, 0.58);
      if (m === "beat") return c.setHSL((BAR_HUE[bar] + li * 0.06) % 1, 1, 0.55);
      return c.setHSL(speedHue(), 1, 0.55);
    };
    const dotColor = (x: number, y: number, t: number) => {
      const m = live.current.mode;
      if (m === "text") return `hsl(${((Math.atan2(y, x) / Math.PI) * 180 + t * 40 + 360) % 360},100%,62%)`;
      if (m === "clock") return "#ffb06a";
      if (m === "beat") return `hsl(${(BAR_HUE[bar] * 360 + (22 - y) * 3) % 360},100%,62%)`;
      return `hsl(${speedHue() * 360},100%,60%)`;
    };
    const drawPov = (g: CanvasRenderingContext2D, N: number, t: number) => {
      const L = live.current, cx = N / 2;
      g.textAlign = "center";
      g.textBaseline = "middle";
      if (L.mode === "text") {
        const txt = (L.msg || " ").toUpperCase();
        const fs = fitText(g, N, txt, 24);
        if (fs <= 12 && txt.length > 5) {
          g.font = `800 16px ${FONT}`;
          const tw = g.measureText(txt + "  ").width;
          g.textAlign = "left";
          g.fillText(txt, N - ((t * 14) % (tw + N)), cx + 1);
        } else g.fillText(txt, cx, cx + 1);
      } else if (L.mode === "clock") {
        const d = new Date();
        if (L.face === "digital") {
          const hm = d.toTimeString().slice(0, 5);
          fitText(g, N, hm, 17);
          g.fillText(hm, cx, cx - 3);
          g.font = `700 8px ${MONO}`;
          g.fillText(String(d.getSeconds()).padStart(2, "0"), cx, cx + 11);
          return;
        }
        g.lineWidth = 1.4;
        g.beginPath();
        g.arc(cx, cx, cx - 1.5, 0, 7);
        g.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2, r = cx - 5;
          g.beginPath();
          g.arc(cx + Math.sin(a) * r, cx - Math.cos(a) * r, i % 3 ? 0.9 : 1.8, 0, 7);
          g.fill();
        }
        const s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
        const hand = (a: number, len: number, wd: number) => {
          g.lineWidth = wd;
          g.beginPath();
          g.moveTo(cx, cx);
          g.lineTo(cx + Math.sin(a) * len, cx - Math.cos(a) * len);
          g.stroke();
        };
        hand((h / 12) * Math.PI * 2, cx * 0.48, 3.2);
        hand((m / 60) * Math.PI * 2, cx * 0.74, 2.2);
        hand((s / 60) * Math.PI * 2, cx * 0.84, 1.1);
        g.beginPath();
        g.arc(cx, cx, 2.5, 0, 7);
        g.fill();
      } else if (L.mode === "beat") {
        const bars = 11, bw = (N * 0.78) / bars;
        if (beat?.on) beat.an.getByteFrequencyData(beat.fd);
        for (let i = 0; i < bars; i++) {
          const v = beat?.on ? beat.fd[2 + Math.floor(Math.pow(i / bars, 1.6) * 60)] / 255 : 0.1 + 0.08 * Math.sin(t * 3 + i);
          const hg = Math.max(1.5, v * N * 0.62);
          g.fillRect(N * 0.11 + i * bw, cx - hg / 2, bw * 0.7, hg);
        }
      } else {
        const r = String(rpmOf(w));
        fitText(g, N, r, 19);
        g.fillText(r, cx, cx - 3);
        g.font = `700 7px ${MONO}`;
        g.fillText("RPM", cx, cx + 11);
      }
    };
    const renderDots = (t: number) => {
      sg.clearRect(0, 0, NDOT, NDOT);
      sg.fillStyle = sg.strokeStyle = "#fff";
      drawPov(sg, NDOT, t);
      const d = sg.getImageData(0, 0, NDOT, NDOT).data, s = 512 / NDOT, half = NDOT / 2;
      dg.clearRect(0, 0, 512, 512);
      for (let y = 0; y < NDOT; y++)
        for (let x = 0; x < NDOT; x++) {
          const dx = x + 0.5 - half, dy = y + 0.5 - half;
          if (dx * dx + dy * dy > half * half) continue;
          const v = d[(y * NDOT + x) * 4 + 3] / 255;
          if (v < 0.35) continue;
          dg.fillStyle = dotColor(dx, dy, t);
          dg.globalAlpha = Math.min(1, v * 1.2);
          dg.beginPath();
          dg.arc((x + 0.5) * s, (y + 0.5) * s, s * 0.36, 0, 7);
          dg.fill();
        }
      dg.globalAlpha = 1;
      dotTex.needsUpdate = true;
    };

    // size + visibility
    const size = () => {
      const W = el.clientWidth, H = el.clientHeight;
      if (!W || !H) return;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();
    let visible = true;
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; });
    io.observe(el);

    const clock = new THREE.Clock();
    let acc = 0, hudAcc = 0, elapsed = 0, pulse = 0;
    renderer.setAnimationLoop(() => {
      const raw = clock.getDelta();
      if (!visible) return;
      const dt = Math.min(raw, 0.05);
      elapsed += dt;
      const t = elapsed, L = live.current;

      // flick button + beat
      if (L.flick) { w += Math.sign(w || 1) * L.flick; w = Math.max(-95, Math.min(95, w)); L.flick = 0; }
      const wantBeat = L.mode === "beat" && L.sound && (L.motor || Math.abs(w) > 6);
      if (wantBeat && audio() && beat && !beat.on) beat.play();
      if (!wantBeat && beat?.on) beat.stop();
      if (L.kick) { pulse = 1; if (L.mode === "beat") w += 4 * (Math.sign(w) || 1); L.kick = 0; }

      if (L.motor) w += ((L.mode === "beat" ? 36 : 42) - w) * Math.min(1, dt * 1.5);
      spin.rotation.y += w * dt;
      w = Math.sign(w) * Math.max(0, Math.abs(w) - dt * 0.9);
      w *= Math.pow(0.88, dt);
      if (Math.abs(w) < 0.05) w = 0;
      pulse *= Math.pow(0.002, dt);
      const glow = 1 + pulse * 1.5;

      const a0 = spin.rotation.y, trail = Math.min(Math.abs(w) * 0.09, 5.6), sgn = Math.sign(w) || 1;
      leds.forEach(([x, z], li) => {
        const ra = Math.atan2(z, x), r = Math.hypot(x, z);
        for (let k = 0; k < T; k++) {
          const f = k / (T - 1), a = -a0 + ra + sgn * f * trail, i = (li * T + k) * 3;
          pos[i] = Math.cos(a) * r;
          pos[i + 1] = 0.18;
          pos[i + 2] = Math.sin(a) * r;
          color(li, a, t);
          const fade = Math.pow(1 - f, 1.6) * glow;
          col[i] = c.r * fade;
          col[i + 1] = c.g * fade;
          col[i + 2] = c.b * fade;
        }
        const la = -a0 + ra;
        ledMeshes[li].position.set(Math.cos(la) * r, 0.18, Math.sin(la) * r);
        color(li, la, t);
        ledMeshes[li].material.color.copy(c).multiplyScalar(1.4);
        lights[li].position.set(Math.cos(la) * r * 0.9, 0.45, Math.sin(la) * r * 0.9);
        lights[li].color.copy(c);
        lights[li].intensity = (2.5 + Math.min(4, Math.abs(w) * 0.08)) * glow;
      });
      pmat.size = 0.22 * (1 + pulse * 0.6);
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;

      const op = Math.min(0.95, Math.max(0, (Math.abs(w) - (L.mode === "speed" ? 10 : 16)) / 22));
      disc.material.opacity = op * (1 + pulse * 0.3);
      acc += dt;
      if (op > 0 && acc > 0.04) { acc = 0; renderDots(t); }

      // overdrive sparks
      const rpm = rpmOf(w), od = L.mode === "speed" && rpm > L.overdriveRpm;
      if (od)
        for (let k = 0; k < 3; k++) {
          const a = Math.random() * Math.PI * 2, r = 1.25;
          sp[si * 3] = Math.cos(a) * r;
          sp[si * 3 + 1] = 0.18;
          sp[si * 3 + 2] = Math.sin(a) * r;
          sv[si].set(Math.sin(a) * sgn * 4 + Math.cos(a) * 1.5, 1 + Math.random() * 2, -Math.cos(a) * sgn * 4 + Math.sin(a) * 1.5);
          sl[si] = 0.6;
          si = (si + 1) % MAXS;
        }
      for (let i = 0; i < MAXS; i++) {
        if (sl[i] <= 0) { sp[i * 3 + 1] = -10; continue; }
        sl[i] -= dt;
        sv[i].y -= 9 * dt;
        sp[i * 3] += sv[i].x * dt;
        sp[i * 3 + 1] = Math.max(-0.3, sp[i * 3 + 1] + sv[i].y * dt);
        sp[i * 3 + 2] += sv[i].z * dt;
      }
      sgeo.attributes.position.needsUpdate = true;
      el.style.boxShadow = od ? `inset 0 0 ${30 + Math.random() * 20}px #ff3b1f55` : "";

      if (humGain && osc && ac) {
        const on = L.sound ? 1 : 0;
        humGain.gain.setTargetAtTime(on * Math.min(0.04, Math.abs(w) / 1800), ac.currentTime, 0.05);
        osc.frequency.setTargetAtTime(40 + Math.abs(w) * 3, ac.currentTime, 0.05);
      }

      hudAcc += dt;
      if (hudAcc > 0.25) {
        hudAcc = 0;
        const extra = L.mode === "beat" && beat?.on ? ` · ♪ bar ${bar + 1}/4` : od ? " · OVERDRIVE 🔥" : op > 0.5 ? " · POV" : "";
        setHud(`${rpm} RPM${extra}`);
        L.onSpeedChange?.(rpm);
      }
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      beat?.stop();
      ac?.close();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mt) => { (mt as THREE.MeshBasicMaterial).map?.dispose(); mt.dispose(); });
      });
      envRT.dispose();
      pm.dispose();
      renderer.dispose();
      cv.remove();
      el.style.boxShadow = "";
    };
  }, []);

  const pickMode = (m: LedMode) => {
    setMode(m);
    onModeChange?.(m);
  };
  const flick = () => { live.current.flick = 18; };

  const btn: CSSProperties = { border: 0, borderRadius: 999, padding: "8px 14px", minHeight: 36, font: "600 13px ui-sans-serif, system-ui, sans-serif", cursor: "pointer", background: "#ffffffe0", color: "#141414", boxShadow: "0 1px 3px #0004" };
  const on: CSSProperties = { ...btn, background: "#141414", color: "#fff", boxShadow: "0 0 0 1px #fff5" };
  const cta: CSSProperties = { ...btn, background: "#ff7a4d", color: "#1a0d06" };
  const tab = (active: boolean): CSSProperties => ({ ...btn, background: active ? "#fff" : "transparent", color: active ? "#111" : "#ddd", boxShadow: "none", minHeight: 30, padding: "5px 11px" });

  return (
    <div className={`lsp ${className}`} style={{ width: 640, maxWidth: "100%", fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>
      <style>{`.lsp button:focus-visible,.lsp input:focus-visible{outline:3px solid #7aa2ff;outline-offset:2px}`}</style>
      <div
        ref={stageRef}
        style={{ position: "relative", height, overflow: "hidden", borderRadius: 22, userSelect: "none", WebkitUserSelect: "none", touchAction: "none", background: "radial-gradient(120% 90% at 50% 30%,#121220,#050507)" }}
        aria-label="LED fidget spinner. Drag sideways to flick it, or turn the motor on."
        role="img"
      >
        {failed && (
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#aaa", fontSize: 14 }}>WebGL is not available in this browser.</div>
        )}
        <div role="tablist" aria-label="LED mode" style={{ position: "absolute", left: 12, top: 12, zIndex: 5, display: "flex", gap: 4, background: "#000a", padding: 4, borderRadius: 999, backdropFilter: "blur(6px)" }}>
          {MODES.map((m) => (
            <button key={m.id} role="tab" aria-selected={mode === m.id} style={tab(mode === m.id)} onClick={() => pickMode(m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        <div aria-live="polite" style={{ position: "absolute", top: 12, right: 12, zIndex: 5, background: "#000a", color: "#fff", font: `500 13px ${MONO}`, padding: "6px 10px", borderRadius: 10, backdropFilter: "blur(6px)" }}>
          {hud}
        </div>
        <div style={{ position: "absolute", left: 12, right: 12, bottom: 12, zIndex: 5, display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button style={motor ? on : cta} aria-pressed={motor} onClick={() => setMotor((v) => !v)}>
            {motor ? "Motor off" : "Motor on"}
          </button>
          <button style={btn} onClick={flick}>Flick</button>
          {mode === "text" && editable && (
            <input
              value={msg}
              maxLength={16}
              onChange={(e) => setMsg(e.target.value)}
              aria-label="Message"
              style={{ ...btn, cursor: "text", width: 150, font: `600 13px ${MONO}`, textTransform: "uppercase" }}
            />
          )}
          {mode === "clock" && (
            <>
              <button style={face === "analog" ? on : btn} aria-pressed={face === "analog"} onClick={() => setFace("analog")}>Analog</button>
              <button style={face === "digital" ? on : btn} aria-pressed={face === "digital"} onClick={() => setFace("digital")}>Digital</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
