"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

export interface PipeFlowGardenProps {
  /** Level to open first (1 to 50). */
  startLevel?: number;
  /** Open on the level map instead of straight into a level. */
  startOnMap?: boolean;
  /** Unlock every level from the start (otherwise each level opens after the one before it). */
  unlockAll?: boolean;
  /** Show the "Unlock all" switch on the map. */
  showUnlockSwitch?: boolean;
  /** Soft click and water sounds (Web Audio). */
  sound?: boolean;
  /** localStorage key for stars. Set to "" to keep nothing between visits. */
  storageKey?: string;
  /** Called when a level is solved, with the stars earned (1 to 3). */
  onLevelComplete?: (level: number, stars: number) => void;
  className?: string;
}

export const PIPE_LEVELS = 50;
const T = 64; // tile size in SVG units
const OX = 78; // board left edge (room for the tap)
const OY = 14;

type Cell = { m: number; need: boolean }; // m: open sides in its solved direction (N=1, E=2, S=4, W=8)
type Level = { n: number; N: number; src: number; tgts: number[]; cells: Cell[]; start: number[]; path: number[]; par: number; world: number };

/* ---------- pipe maths ---------- */
const rot = (m: number) => ((m << 1) | (m >> 3)) & 15; // turn 90 degrees clockwise
const rotN = (m: number, n: number) => {
  let out = m;
  for (let i = 0; i < (((n % 4) + 4) % 4); i++) out = rot(out);
  return out;
};
const DIR: [bit: number, dr: number, dc: number, opp: number][] = [
  [1, -1, 0, 4],
  [2, 0, 1, 8],
  [4, 1, 0, 1],
  [8, 0, -1, 2],
];

function rng(seed: number) {
  let t = (seed * 2654435761) >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** How each level is built. Boards grow, decoys appear, then T pipes, then more pots. */
export function levelParams(l: number) {
  const N = l <= 5 ? 3 : l <= 12 ? 4 : l <= 20 ? 5 : l <= 32 ? 6 : l <= 44 ? 7 : 8;
  const pots = l <= 26 ? 1 : l <= 42 ? 2 : 3;
  const empty = l <= 4 ? 1 : l <= 8 ? 0.7 : l <= 12 ? 0.4 : l <= 16 ? 0.2 : 0;
  const decoys = l <= 14 ? [5, 10, 3, 6, 12, 9] : l <= 24 ? [5, 10, 3, 6, 12, 9, 7, 11] : [5, 10, 3, 6, 12, 9, 7, 11, 13, 14];
  const band = ([[1, 5], [6, 12], [13, 20], [21, 32], [33, 44], [45, 50]] as const).find(([a, b]) => l >= a && l <= b) ?? [45, 50];
  const t = (l - band[0]) / Math.max(1, band[1] - band[0]);
  const minLen = N + Math.round(t * N * 0.7);
  const world = l <= 15 ? 0 : l <= 32 ? 1 : 2;
  return { N, pots, empty, decoys, minLen, world };
}

type Flow = { wet: boolean[]; depth: number[]; leak: number[]; watered: number[] };

function computeFlow(N: number, src: number, tgts: number[], cells: Cell[], rs: number[]): Flow {
  const wet = cells.map(() => false);
  const depth = cells.map(() => 0);
  const leak = cells.map(() => 0);
  const am = (k: number) => rotN(cells[k].m, rs[k]);
  const s = src * N;
  if (am(s) & 8) {
    wet[s] = true;
    const q = [s];
    while (q.length) {
      const k = q.shift()!;
      const r = Math.floor(k / N);
      const c = k % N;
      const m = am(k);
      for (const [b, dr, dc, opp] of DIR) {
        if (!(m & b)) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= N || nc >= N) {
          const isTap = b === 8 && k === s;
          const isPot = b === 2 && nc === N && tgts.includes(r);
          if (!isTap && !isPot) leak[k] |= b;
          continue;
        }
        const nk = nr * N + nc;
        if (!(am(nk) & opp)) {
          leak[k] |= b;
          continue;
        }
        if (wet[nk]) continue;
        wet[nk] = true;
        depth[nk] = depth[k] + 1;
        q.push(nk);
      }
    }
  }
  const watered = tgts.filter((r) => {
    const k = r * N + N - 1;
    return wet[k] && (am(k) & 2) !== 0;
  });
  return { wet, depth, leak, watered };
}

/** Builds level l. The same number always gives the same board. */
export function generateLevel(l: number): Level {
  const p = levelParams(l);
  const R = rng(l * 7919 + 13);
  const N = p.N;
  const src = N >> 1;
  const shuffle = <X,>(a: X[]) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(R() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const rows = Array.from({ length: N }, (_, i) => i);
  const tgts: number[] = [];
  for (let i = 0; i < p.pots; i++) tgts.push(rows.splice(Math.floor(R() * rows.length), 1)[0]);

  // random walk from a cell to the right edge at row er
  const walk = (sr: number, sc: number, er: number, blocked: number[], minLen: number) => {
    for (let t = 0; t < 400; t++) {
      const seen = new Set(blocked);
      seen.add(sr * N + sc);
      const path: [number, number][] = [[sr, sc]];
      let r = sr;
      let c = sc;
      let steps = 0;
      while (steps++ < N * N * 3) {
        if (c === N - 1 && r === er) break;
        const opts = shuffle([[0, 1], [0, 1], [1, 0], [-1, 0], [0, -1]]).filter(([dr, dc]) => {
          const nr = r + dr;
          const nc = c + dc;
          return nr >= 0 && nc >= 0 && nr < N && nc < N && !seen.has(nr * N + nc);
        });
        if (!opts.length) break;
        r += opts[0][0];
        c += opts[0][1];
        seen.add(r * N + c);
        path.push([r, c]);
      }
      if (c === N - 1 && r === er && path.length >= minLen) return path;
    }
    return null;
  };
  const side = (from: [number, number], to: [number, number]) => {
    const dr = to[0] - from[0];
    const dc = to[1] - from[1];
    return dr === -1 ? 1 : dc === 1 ? 2 : dr === 1 ? 4 : 8;
  };
  const addPath = (path: [number, number][], enter: number, M: Record<number, number>) => {
    path.forEach(([r, c], k) => {
      let m = M[r * N + c] ?? 0;
      if (k === 0) m |= enter;
      else m |= side([r, c], path[k - 1]);
      if (k === path.length - 1) m |= 2;
      else m |= side([r, c], path[k + 1]);
      M[r * N + c] = m;
    });
  };

  for (;;) {
    const M: Record<number, number> = {};
    const first = walk(src, 0, tgts[0], [], p.minLen);
    if (!first) continue;
    addPath(first, 8, M);
    const path = first.map(([r, c]) => r * N + c);
    let ok = true;
    for (let t = 1; t < tgts.length && ok; t++) {
      ok = false;
      for (const k of shuffle(path.slice(1, -1))) {
        const r = Math.floor(k / N);
        const c = k % N;
        if (c === N - 1) continue;
        const branch = walk(r, c, tgts[t], path.filter((x) => x !== k), 3);
        if (!branch) continue;
        addPath(branch, 0, M);
        branch.forEach(([a, b]) => {
          if (!path.includes(a * N + b)) path.push(a * N + b);
        });
        ok = true;
        break;
      }
    }
    if (!ok) continue;
    const cells: Cell[] = Array.from({ length: N * N }, (_, k) => ({
      m: M[k] ?? (R() < p.empty ? 0 : p.decoys[Math.floor(R() * p.decoys.length)]),
      need: k in M,
    }));
    const start = cells.map(() => Math.floor(R() * 4));
    if (computeFlow(N, src, tgts, cells, start).watered.length === tgts.length) continue;
    const par = path.reduce((s, k) => {
      const m = cells[k].m;
      const r = start[k];
      const symmetric = m === 5 || m === 10;
      return s + (symmetric ? (2 - (r % 2)) % 2 : (4 - (r % 4)) % 4);
    }, 0);
    return { n: l, N, src, tgts, cells, start, path, par: par + 1, world: p.world };
  }
}

/* ---------- drawing ---------- */
const WORLDS = [
  { name: "Garden", bg: "linear-gradient(#bfe6ff 0,#e6f6ff 34%,#9fd67a 34%,#7cc15a 100%)", pipe: "#c9d3dc", soil: ["#8a5a3b", "#5e3b25"], frame: "#4e8a3a", tile: "#7a4e33", pot: "#d9774a" },
  { name: "Rooftop", bg: "linear-gradient(#ffb88a 0,#ffd9b0 34%,#c8754a 34%,#a95c38 100%)", pipe: "#d8d2c6", soil: ["#b7643f", "#8e4a2c"], frame: "#7a3f24", tile: "#c9744a", pot: "#4f86c6" },
  { name: "Night garden", bg: "linear-gradient(#1f2b4a 0,#36456e 34%,#3e6b47 34%,#2c5234 100%)", pipe: "#c9d3dc", soil: ["#3b4a3a", "#22301f"], frame: "#1b2a1c", tile: "#4b5d47", pot: "#c7774a" },
];
const CORNERS = [3, 6, 12, 9];
const ARM: Record<number, string> = { 1: "M32 32 V0", 2: "M32 32 H64", 4: "M32 32 V64", 8: "M32 32 H0" };
const FLANGE: [number, string][] = [[1, "M19 3 H45"], [2, "M61 19 V45"], [4, "M19 61 H45"], [8, "M3 19 V45"]];

function pipeShape(m: number) {
  const ci = CORNERS.indexOf(m);
  if (ci >= 0) return { paths: ["M32 0 A32 32 0 0 0 64 32"], turn: ci, arms: false };
  if (m === 5 || m === 10) return { paths: ["M32 0 V64"], turn: m === 10 ? 1 : 0, arms: false };
  return { paths: [1, 2, 4, 8].filter((b) => m & b).map((b) => ARM[b]), turn: 0, arms: true };
}

function Pipe({ m, wet, delay, color }: { m: number; wet: boolean; delay: number; color: string }) {
  if (!m) return null;
  const { paths, turn, arms } = pipeShape(m);
  const cap = arms ? "round" : "butt";
  return (
    <>
      <g transform={turn ? `rotate(${turn * 90} 32 32)` : undefined}>
        {paths.map((d) => <path key={`o${d}`} d={d} stroke="#5b6670" strokeWidth={24} fill="none" strokeLinecap={cap} />)}
        {paths.map((d) => <path key={`i${d}`} d={d} stroke={color} strokeWidth={18} fill="none" strokeLinecap={cap} />)}
        {arms && paths.length > 1 && <circle cx={32} cy={32} r={12} fill={color} stroke="#5b6670" strokeWidth={3} />}
        {paths.map((d) => (
          <path
            key={`w${d}`}
            className="pfg-water"
            d={d}
            pathLength={1}
            stroke="#2f9bff"
            strokeWidth={10}
            fill="none"
            strokeDasharray="1 1"
            strokeLinecap="round"
            style={{ strokeDashoffset: wet ? 0 : 1, transitionDelay: wet ? `${delay}s` : "0s" }}
          />
        ))}
        {wet && paths.map((d) => <path key={`f${d}`} className="pfg-flow" d={d} stroke="#bfe6ff" strokeWidth={3} fill="none" opacity={0.8} strokeLinecap="round" />)}
        {paths.map((d) => <path key={`h${d}`} d={d} stroke="#ffffff70" strokeWidth={3} fill="none" transform="translate(-5,-4)" strokeLinecap="round" />)}
      </g>
      {FLANGE.filter(([b]) => m & b).map(([b, d]) => <path key={b} d={d} stroke="#46515a" strokeWidth={6} strokeLinecap="round" />)}
      {arms && paths.length === 1 && <circle cx={32} cy={32} r={9} fill="#46515a" />}
    </>
  );
}

const FLOWER = ["#ff6fae", "#ffd43b", "#b197fc"];
function Plant({ grown, pot, i }: { grown: boolean; pot: string; i: number }) {
  return (
    <g className={grown ? "pfg-plant pfg-grown" : "pfg-plant"}>
      <path d="M22 44 h52 l-7 26 h-38z" fill={pot} stroke="#00000030" strokeWidth={2} />
      <rect x={18} y={40} width={60} height={8} rx={3} fill={pot} />
      <ellipse cx={48} cy={44} rx={26} ry={4} fill="#5b3a24" />
      <path className="pfg-stem" d="M48 42 C46 30 50 20 48 6" stroke="#4caf50" strokeWidth={5} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" />
      <g className="pfg-leaves">
        <ellipse cx={38} cy={28} rx={10} ry={5} fill="#5cbf5f" transform="rotate(-30 38 28)" />
        <ellipse cx={58} cy={22} rx={10} ry={5} fill="#5cbf5f" transform="rotate(30 58 22)" />
      </g>
      <g className="pfg-flower">
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={48} cy={-4} rx={6} ry={10} fill={FLOWER[i % 3]} transform={`rotate(${a} 48 6)`} />)}
        <circle cx={48} cy={6} r={5} fill="#fff3bf" />
      </g>
    </g>
  );
}

const TIPS: [number, string][] = [
  [1, "Tap a pipe to turn it. Get water from the tap to the plant."],
  [5, "Nice! The board is a little bigger now."],
  [9, "Some pipes are decoys. You will not need them all."],
  [15, "T pipes are here: they open on three sides."],
  [16, "New world: the Rooftop."],
  [27, "Two pots now. Water both of them."],
  [33, "New world: the Night garden."],
  [43, "Three pots! Final stretch."],
];

let audio: AudioContext | null = null;
function tone(freq: number, dur = 0.05, vol = 0.05, type: OscillatorType = "triangle") {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + dur);
  } catch {
    /* audio not available */
  }
}
function splash(dur = 0.5, vol = 0.08) {
  try {
    audio ??= new AudioContext();
    const n = Math.floor(audio.sampleRate * dur);
    const buf = audio.createBuffer(1, n, audio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = audio.createBufferSource();
    const f = audio.createBiquadFilter();
    const g = audio.createGain();
    f.type = "lowpass";
    f.frequency.value = 900;
    g.gain.value = vol;
    s.buffer = buf;
    s.connect(f).connect(g).connect(audio.destination);
    s.start();
  } catch {
    /* audio not available */
  }
}

export default function PipeFlowGarden({
  startLevel = 1,
  startOnMap = false,
  unlockAll = false,
  showUnlockSwitch = true,
  sound = true,
  storageKey = "pipe-flow-garden-stars",
  onLevelComplete,
  className = "",
}: PipeFlowGardenProps) {
  const [levelNo, setLevelNo] = useState(Math.min(PIPE_LEVELS, Math.max(1, Math.round(startLevel))));
  const level = useMemo(() => generateLevel(levelNo), [levelNo]);
  // turns per tile, tagged with the level they belong to so a level change never reads old turns
  const [turns, setTurns] = useState<{ n: number; rs: number[] }>({ n: level.n, rs: level.start });
  const rs = turns.n === level.n ? turns.rs : level.start;
  const setRs = (f: (prev: number[]) => number[]) => setTurns((t) => ({ n: level.n, rs: f(t.n === level.n ? t.rs : level.start) }));
  const [hist, setHist] = useState<number[]>([]);
  const [hinted, setHinted] = useState(0);
  const [hintK, setHintK] = useState<number | null>(null);
  const [result, setResult] = useState<number | null>(null); // stars after a win
  const [onMap, setOnMap] = useState(startOnMap);
  const [allOpen, setAllOpen] = useState(unlockAll);
  const [stars, setStars] = useState<Record<number, number>>({});
  const wonRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const play = (on: boolean, f: () => void) => {
    if (on) f();
  };

  // load saved stars
  useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
      if (saved && typeof saved === "object") setStars(saved);
    } catch {
      /* storage blocked */
    }
  }, [storageKey]);

  // fresh board when the level changes
  useEffect(() => {
    setTurns({ n: level.n, rs: level.start });
    setHist([]);
    setHinted(0);
    setHintK(null);
    setResult(null);
    wonRef.current = false;
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [level]);

  const flow = useMemo(() => computeFlow(level.N, level.src, level.tgts, level.cells, rs), [level, rs]);
  const solved = flow.watered.length === level.tgts.length;

  useEffect(() => {
    if (!solved || wonRef.current) return;
    wonRef.current = true;
    play(sound, () => splash(0.6, 0.1));
    const rots = hist.length;
    const got = rots <= level.par && !hinted ? 3 : rots <= level.par + 4 ? 2 : 1;
    timer.current = setTimeout(() => {
      setResult(got);
      setStars((prev) => {
        const next = { ...prev, [level.n]: Math.max(prev[level.n] ?? 0, got) };
        if (storageKey) {
          try {
            localStorage.setItem(storageKey, JSON.stringify(next));
          } catch {
            /* storage blocked */
          }
        }
        return next;
      });
      onLevelComplete?.(level.n, got);
    }, 1400);
  }, [solved, hist.length, hinted, level, sound, storageKey, onLevelComplete]);

  const turn = (k: number, d = 1) => {
    if (wonRef.current || !level.cells[k].m) return;
    setRs((prev) => prev.map((r, i) => (i === k ? r + d : r)));
    if (d > 0) setHist((h) => [...h, k]);
    setHintK(null);
    play(sound, () => tone(440 + Math.random() * 80));
  };
  const undo = () => {
    if (!hist.length || wonRef.current) return;
    const k = hist[hist.length - 1];
    setHist((h) => h.slice(0, -1));
    setRs((prev) => prev.map((r, i) => (i === k ? r - 1 : r)));
    play(sound, () => tone(360));
  };
  const hint = () => {
    if (wonRef.current) return;
    const k = level.path.find((i) => rotN(level.cells[i].m, rs[i]) !== level.cells[i].m);
    if (k == null) return;
    setHintK(k);
    setHinted((h) => h + 1);
  };
  const restart = () => {
    if (timer.current) clearTimeout(timer.current);
    setTurns({ n: level.n, rs: level.start });
    setHist([]);
    setHinted(0);
    setHintK(null);
    setResult(null);
    wonRef.current = false;
  };
  const isOpen = (l: number) => allOpen || l === 1 || (stars[l - 1] ?? 0) > 0;
  const goTo = (l: number) => {
    setLevelNo(l);
    setOnMap(false);
  };

  const w = WORLDS[level.world];
  const { N } = level;
  const W = N * T + OX + 96;
  const H = N * T + OY * 2 + 10;
  const tip = [...TIPS].reverse().find(([l]) => l <= level.n)?.[1] ?? TIPS[0][1];
  const total = Object.values(stars).reduce((a, b) => a + b, 0);

  const onKey = (e: KeyboardEvent<SVGGElement>, k: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      turn(k);
    }
  };
  const onContext = (e: MouseEvent<SVGGElement>, k: number) => {
    e.preventDefault();
    turn(k, -1);
  };

  return (
    <div className={`pfg ${className}`} style={{ background: w.bg }}>
      <style>{CSS}</style>

      <div className="pfg-top">
        <button type="button" className="pfg-btn" onClick={() => setOnMap(true)}>Map</button>
        <span className="pfg-pill">Level {level.n} · {N}×{N}{level.tgts.length > 1 ? ` · ${level.tgts.length} pots` : ""}</span>
        <span className="pfg-pill">Turns <b>{hist.length}</b> · 3★ at <b>{level.par}</b></span>
      </div>
      <p className="pfg-tip">{tip}</p>

      <div className="pfg-stage">
        <svg viewBox={`0 0 ${W} ${H}`} className="pfg-board" role="group" aria-label={`Level ${level.n} pipe board`}>
          <defs>
            <radialGradient id={`pfg-soil-${level.world}`} cx=".5" cy=".4">
              <stop offset="0" stopColor={w.soil[0]} />
              <stop offset="1" stopColor={w.soil[1]} />
            </radialGradient>
          </defs>
          <rect x={OX - 10} y={OY - 10} width={N * T + 20} height={N * T + 20} rx={18} fill={w.frame} />
          <rect x={OX - 4} y={OY - 4} width={N * T + 8} height={N * T + 8} rx={14} fill={`url(#pfg-soil-${level.world})`} />

          {/* tap */}
          <g transform={`translate(${OX - 74},${OY + level.src * T})`}>
            <rect x={40} y={20} width={36} height={24} fill={w.pipe} stroke="#5b6670" strokeWidth={3} />
            <rect x={6} y={14} width={40} height={36} rx={8} fill="#9aa7b2" stroke="#5b6670" strokeWidth={3} />
            <rect x={18} y={0} width={14} height={16} fill="#9aa7b2" stroke="#5b6670" strokeWidth={3} />
            <rect x={6} y={-8} width={38} height={10} rx={5} fill="#e03131" />
            <rect x={40} y={27} width={36} height={10} fill="#2f9bff" />
          </g>

          {/* pots */}
          {level.tgts.map((r, i) => (
            <g key={r} transform={`translate(${OX + N * T},${OY + r * T})`}>
              <rect x={0} y={20} width={20} height={24} fill={w.pipe} stroke="#5b6670" strokeWidth={3} />
              <Plant grown={flow.watered.includes(r)} pot={w.pot} i={i} />
            </g>
          ))}

          {/* tiles */}
          {level.cells.map((cell, k) => {
            const r = Math.floor(k / N);
            const c = k % N;
            return (
              <g key={`${level.n}-${k}`} transform={`translate(${OX + c * T},${OY + r * T})`}>
                <rect x={2} y={2} width={60} height={60} rx={10} fill={w.tile} opacity={0.55} />
                {hintK === k && <rect className="pfg-hint" x={3} y={3} width={58} height={58} rx={10} fill="none" stroke="#ffd43b" strokeWidth={4} />}
                <g
                  className={cell.m ? "pfg-tile" : "pfg-tile pfg-empty"}
                  style={{ transform: `rotate(${rs[k] * 90}deg)` }}
                  role={cell.m ? "button" : undefined}
                  tabIndex={cell.m ? 0 : undefined}
                  aria-label={cell.m ? `Pipe at row ${r + 1}, column ${c + 1}${flow.wet[k] ? ", has water" : ""}. Press to turn.` : undefined}
                  onClick={() => turn(k)}
                  onContextMenu={(e) => onContext(e, k)}
                  onKeyDown={(e) => onKey(e, k)}
                >
                  <rect x={0} y={0} width={64} height={64} fill="transparent" />
                  <Pipe m={cell.m} wet={flow.wet[k]} delay={flow.depth[k] * 0.06} color={w.pipe} />
                </g>
              </g>
            );
          })}

          {/* leaks */}
          {level.cells.flatMap((_, k) =>
            flow.wet[k] && flow.leak[k]
              ? DIR.filter(([b]) => flow.leak[k] & b).map(([b, dr, dc]) => (
                  <circle key={`${k}-${b}`} className="pfg-drip" cx={OX + (k % N) * T + 32 + dc * 30} cy={OY + Math.floor(k / N) * T + 32 + dr * 30} r={4} fill="#2f9bff" />
                ))
              : [],
          )}
        </svg>

        {result !== null && (
          <div className="pfg-win" role="dialog" aria-label="Level complete">
            <b>{level.n === PIPE_LEVELS ? "All 50 levels done!" : `Level ${level.n} complete!`}</b>
            <span className="pfg-stars" aria-label={`${result} of 3 stars`}>{"★".repeat(result)}{"☆".repeat(3 - result)}</span>
            <span>{hist.length} turns · 3 stars at {level.par} or fewer{hinted ? " without hints" : ""}</span>
            <div className="pfg-row">
              <button type="button" className="pfg-btn" onClick={() => setOnMap(true)}>Map</button>
              {level.n < PIPE_LEVELS && <button type="button" className="pfg-btn pfg-go" onClick={() => goTo(level.n + 1)}>Next level</button>}
            </div>
          </div>
        )}
      </div>

      <div className="pfg-row">
        <button type="button" className="pfg-btn" onClick={undo} disabled={!hist.length}>Undo</button>
        <button type="button" className="pfg-btn" onClick={hint}>Hint</button>
        <button type="button" className="pfg-btn" onClick={restart}>Restart</button>
      </div>

      {onMap && (
        <div className="pfg-map" role="dialog" aria-label="Level map">
          <div className="pfg-maphead">
            <b>Pipe Flow Garden</b>
            <span>★ {total} / {PIPE_LEVELS * 3}</span>
            {showUnlockSwitch && (
              <button type="button" className="pfg-btn pfg-small" onClick={() => setAllOpen((v) => !v)}>
                {allOpen ? "Lock again" : "Unlock all"}
              </button>
            )}
            <button type="button" className="pfg-btn pfg-small" onClick={() => setOnMap(false)}>Close</button>
          </div>
          {WORLDS.map((wd, wi) => (
            <section key={wd.name} className="pfg-world" style={{ background: wd.bg }}>
              <h4>World {wi + 1}: {wd.name}</h4>
              <div className="pfg-grid">
                {Array.from({ length: PIPE_LEVELS }, (_, i) => i + 1)
                  .filter((l) => levelParams(l).world === wi)
                  .map((l) => {
                    const open = isOpen(l);
                    const s = stars[l] ?? 0;
                    return (
                      <button
                        type="button"
                        key={l}
                        className={`pfg-lv${l === level.n ? " pfg-cur" : ""}${open ? "" : " pfg-lock"}`}
                        onClick={() => open && goTo(l)}
                        aria-disabled={!open}
                        aria-label={`Level ${l}${open ? `, ${s} stars` : ", locked"}`}
                      >
                        {open ? l : "🔒"}
                        <small>{open && s ? "★".repeat(s) : ""}</small>
                      </button>
                    );
                  })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

const CSS = `
.pfg{position:relative;width:min(600px,calc(100vw - 64px));margin:0 auto;border-radius:24px;overflow:hidden;padding:14px 12px 14px;display:flex;flex-direction:column;align-items:center;gap:10px;font-family:var(--font-lexend),system-ui,sans-serif;color:#2d3a25;user-select:none;-webkit-user-select:none}
.pfg-top,.pfg-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center}
.pfg-pill{background:#fffdf5e6;border-radius:999px;padding:5px 12px;font-size:13px;font-weight:500;box-shadow:0 1px 3px #0002}
.pfg-pill b{color:#1f7a3a}
.pfg-tip{margin:0;background:#fffdf5;border-radius:14px;padding:7px 14px;font-size:14px;text-align:center;box-shadow:0 2px 6px #0002;max-width:96%}
.pfg-btn{border:0;border-radius:999px;padding:8px 16px;min-height:42px;font:600 14px var(--font-lexend),system-ui,sans-serif;cursor:pointer;background:#fffdf5;color:#2d3a25;box-shadow:0 2px 0 #0003}
.pfg-btn:disabled{opacity:.5;cursor:default}
.pfg-btn:active:not(:disabled){transform:translateY(1px);box-shadow:none}
.pfg-go{background:#2f8f4e;color:#fff}
.pfg-small{min-height:36px;padding:5px 12px;font-size:13px}
.pfg-btn:focus-visible,.pfg-lv:focus-visible,.pfg-tile:focus-visible{outline:3px solid #ffcf33;outline-offset:2px}
.pfg-stage{position:relative;width:100%}
.pfg-board{display:block;width:100%;height:auto;touch-action:manipulation}
.pfg-tile{cursor:pointer;transition:transform .22s cubic-bezier(.3,1.5,.6,1);transform-box:fill-box;transform-origin:center;outline:none}
.pfg-empty{cursor:default}
.pfg-water{transition:stroke-dashoffset .35s linear}
.pfg-flow{stroke-dasharray:5 13;animation:pfg-fl .7s linear infinite}
@keyframes pfg-fl{to{stroke-dashoffset:-18}}
.pfg-hint{animation:pfg-blink .9s ease-in-out infinite}
@keyframes pfg-blink{50%{opacity:.25}}
.pfg-drip{animation:pfg-drip 1s ease-in infinite}
@keyframes pfg-drip{from{transform:translateY(0);opacity:1}to{transform:translateY(14px);opacity:0}}
.pfg-stem{stroke-dashoffset:.72;transition:stroke-dashoffset .8s}
.pfg-leaves{transform-origin:48px 30px;transform:scale(.4);transition:transform .6s .3s}
.pfg-flower{transform-origin:48px 6px;transform:scale(0);transition:transform .6s .7s cubic-bezier(.3,1.6,.5,1)}
.pfg-grown .pfg-stem{stroke-dashoffset:0}
.pfg-grown .pfg-leaves,.pfg-grown .pfg-flower{transform:scale(1)}
.pfg-win{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#163a22c4;color:#fff;text-align:center;border-radius:16px;padding:16px;animation:pfg-in .35s}
.pfg-win b{font-size:28px;line-height:1.1}
.pfg-stars{font-size:38px;color:#ffd43b;letter-spacing:4px}
@keyframes pfg-in{from{opacity:0}}
.pfg-map{position:absolute;inset:0;overflow-y:auto;background:#e9f8ff;z-index:5}
.pfg-maphead{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:14px 10px 12px;position:sticky;top:0;background:#e9f8fff2;z-index:1}
.pfg-maphead b{font-size:22px;width:100%;text-align:center}
.pfg-world{padding:10px 14px 20px}
.pfg-world h4{margin:4px auto 12px;width:max-content;font-size:15px;font-weight:600;color:#fff;background:#0005;border-radius:999px;padding:3px 14px}
.pfg-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px 8px;max-width:440px;margin:0 auto}
.pfg-lv{border:0;aspect-ratio:1;width:100%;max-width:72px;min-height:44px;margin:0 auto;border-radius:50%;font:700 18px var(--font-lexend),system-ui,sans-serif;cursor:pointer;background:#fffdf5;color:#2d3a25;box-shadow:0 4px 0 #0003;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.pfg-lv small{font-size:10px;color:#f08c00;margin-top:3px;letter-spacing:1px;min-height:10px}
.pfg-cur{background:#ffd43b;box-shadow:0 0 0 4px #fff,0 4px 0 #0003}
.pfg-lock{background:#ffffff70;color:#0006;cursor:not-allowed}
@media (prefers-reduced-motion:reduce){.pfg-tile,.pfg-water,.pfg-stem,.pfg-leaves,.pfg-flower{transition:none}.pfg-flow,.pfg-hint,.pfg-drip,.pfg-win{animation:none}}
`;
