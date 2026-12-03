"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

type Sides = [number, number, number, number]; // top, right, bottom, left
type Layer = "margin" | "border" | "padding";

export interface BoxModelCss {
  width: number;
  lineHeight: number;
  margin: Sides;
  border: Sides;
  padding: Sides;
  boxSizing: "content-box" | "border-box";
}

export interface BoxModelInspectorProps {
  /** Text inside the live element. */
  label?: string;
  /** CSS class name used in the generated code. */
  selector?: string;
  /** Starting values. Sides go top, right, bottom, left. */
  defaultMargin?: Sides;
  defaultBorder?: Sides;
  defaultPadding?: Sides;
  /** Starting width of the content box, in px. */
  defaultWidth?: number;
  /** Starting line height (content height), in px. */
  defaultHeight?: number;
  /** Start with "content-box" (the CSS default) or "border-box". */
  defaultBoxSizing?: "content-box" | "border-box";
  /** Start in X-ray view (DevTools colours) or the real look. */
  defaultView?: "xray" | "real";
  /** Change all 4 sides of a layer together at the start. */
  linkSides?: boolean;
  /** Soft ticks while dragging (Web Audio). */
  sound?: boolean;
  /** Called on every change with the current values. */
  onChange?: (css: BoxModelCss) => void;
  className?: string;
}

const SIDE_NAMES = ["top", "right", "bottom", "left"] as const;
const MAX: Record<Layer | "width" | "height", number> = { margin: 60, border: 20, padding: 60, width: 320, height: 80 };
const MIN: Record<Layer | "width" | "height", number> = { margin: 0, border: 0, padding: 0, width: 20, height: 12 };

const INFO: Record<Layer | "content", string> = {
  margin: "Margin is empty space outside the border. It pushes other elements away and never shows a background.",
  border: "Border is the wall around the element. In content-box it adds to the width.",
  padding: "Padding is the cushion between the border and the content. The background shows here.",
  content: "Content is where the text lives. In content-box, width measures only this part.",
};

let ctx: AudioContext | null = null;
function tick(freq: number) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.015, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.05);
  } catch {
    /* audio is optional */
  }
}

const shorthand = (a: Sides) =>
  a.every((x) => x === a[0])
    ? `${a[0]}px`
    : a[0] === a[2] && a[1] === a[3]
      ? `${a[0]}px ${a[1]}px`
      : a.map((x) => `${x}px`).join(" ");

const clamp = (k: keyof typeof MAX, n: number) => Math.max(MIN[k], Math.min(MAX[k], Math.round(n)));

export default function BoxModelInspector({
  label = "Subscribe",
  selector = ".subscribe",
  defaultMargin = [16, 16, 16, 16],
  defaultBorder = [3, 3, 3, 3],
  defaultPadding = [12, 28, 12, 28],
  defaultWidth = 160,
  defaultHeight = 24,
  defaultBoxSizing = "content-box",
  defaultView = "xray",
  linkSides = true,
  sound = true,
  onChange,
  className = "",
}: BoxModelInspectorProps) {
  const [margin, setMargin] = useState<Sides>(defaultMargin);
  const [border, setBorder] = useState<Sides>(defaultBorder);
  const [padding, setPadding] = useState<Sides>(defaultPadding);
  const [width, setWidth] = useState(defaultWidth);
  const [height, setHeight] = useState(defaultHeight);
  const [sizing, setSizing] = useState(defaultBoxSizing);
  const [xray, setXray] = useState(defaultView === "xray");
  const [linked, setLinked] = useState(linkSides);
  const [hot, setHot] = useState<Layer | "content" | null>(null);
  const [copied, setCopied] = useState("");
  const drag = useRef<{ x: number; start: number } | null>(null);

  const state = { margin, border, padding };
  const setters = { margin: setMargin, border: setBorder, padding: setPadding };

  const emit = (patch: Partial<BoxModelCss>) =>
    onChange?.({ width, lineHeight: height, margin, border, padding, boxSizing: sizing, ...patch });

  const get = (k: Layer | "width" | "height", i: number) => (k === "width" ? width : k === "height" ? height : state[k][i]);

  const set = (k: Layer | "width" | "height", i: number, raw: number) => {
    const v = clamp(k, raw);
    if (v === get(k, i)) return;
    if (sound) tick(500 + v * 8);
    if (k === "width") return setWidth(v), emit({ width: v });
    if (k === "height") return setHeight(v), emit({ lineHeight: v });
    const next = (linked ? [v, v, v, v] : state[k].map((x, j) => (j === i ? v : x))) as Sides;
    setters[k](next);
    emit({ [k]: next });
  };

  const handlers = (k: Layer | "width" | "height", i: number) => ({
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, start: get(k, i) };
    },
    onPointerMove: (e: PointerEvent<HTMLButtonElement>) => {
      if (drag.current) set(k, i, drag.current.start + (e.clientX - drag.current.x) / 3);
    },
    onPointerUp: () => (drag.current = null),
    onPointerCancel: () => (drag.current = null),
    onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
      const step = e.shiftKey ? 10 : 1;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") set(k, i, get(k, i) + step);
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") set(k, i, get(k, i) - step);
      else return;
      e.preventDefault();
    },
  });

  const num = (k: Layer | "width" | "height", i: number, pos = "") => (
    <button
      type="button"
      className={`bmi-v ${pos}`}
      aria-label={k === "width" || k === "height" ? `${k} ${get(k, i)}px` : `${k} ${SIDE_NAMES[i]} ${get(k, i)}px`}
      title="Drag left or right, or use arrow keys (Shift = 10)"
      {...handlers(k, i)}
    >
      {get(k, i)}
    </button>
  );

  const layer = (k: Layer, children: React.ReactNode) => (
    <div className={`bmi-lay bmi-${k} ${hot === k ? "is-hot" : ""}`} onPointerEnter={() => setHot(k)} onPointerLeave={() => setHot(null)}>
      <span className="bmi-lab">{k}</span>
      {num(k, 0, "t")}
      {num(k, 1, "r")}
      {num(k, 2, "b")}
      {num(k, 3, "l")}
      {children}
    </div>
  );

  const horiz = (s: Sides) => s[1] + s[3];
  const outer = sizing === "border-box" ? Math.max(width, horiz(padding) + horiz(border)) : width + horiz(padding) + horiz(border);
  const content = sizing === "border-box" ? Math.max(0, width - horiz(padding) - horiz(border)) : width;
  const total = outer + horiz(margin);

  const code =
    `${selector} {\n` +
    (sizing === "border-box" ? `  box-sizing: border-box;\n` : "") +
    `  width: ${width}px;\n  line-height: ${height}px;\n  padding: ${shorthand(padding)};\n  border: ${shorthand(border)} solid;\n  margin: ${shorthand(margin)};\n}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied("Copied ✓");
    } catch {
      setCopied("Copy blocked");
    }
    setTimeout(() => setCopied(""), 1500);
  };

  const reset = () => {
    setMargin(defaultMargin);
    setBorder(defaultBorder);
    setPadding(defaultPadding);
    setWidth(defaultWidth);
    setHeight(defaultHeight);
    setSizing(defaultBoxSizing);
  };

  const tip = hot ? INFO[hot] : null;

  return (
    <div className={`bmi ${className}`}>
      <style>{CSS}</style>
      <div className="bmi-col">
        <div className="bmi-dt">
          {layer(
            "margin",
            layer(
              "border",
              layer(
                "padding",
                <div className={`bmi-core ${hot === "content" ? "is-hot" : ""}`} onPointerEnter={() => setHot("content")} onPointerLeave={() => setHot(null)}>
                  {num("width", 0)} <span aria-hidden>×</span> {num("height", 0)}
                </div>,
              ),
            ),
          )}
        </div>
        <div className="bmi-row">
          <div className="bmi-seg" role="group" aria-label="Sides">
            <button type="button" className={linked ? "on" : ""} aria-pressed={linked} onClick={() => setLinked(true)}>4 sides together</button>
            <button type="button" className={!linked ? "on" : ""} aria-pressed={!linked} onClick={() => setLinked(false)}>Each side</button>
          </div>
          <div className="bmi-seg" role="group" aria-label="box-sizing">
            <button type="button" className={sizing === "content-box" ? "on" : ""} aria-pressed={sizing === "content-box"} onClick={() => (setSizing("content-box"), emit({ boxSizing: "content-box" }))}>content-box</button>
            <button type="button" className={sizing === "border-box" ? "on" : ""} aria-pressed={sizing === "border-box"} onClick={() => (setSizing("border-box"), emit({ boxSizing: "border-box" }))}>border-box</button>
          </div>
        </div>
        <p className="bmi-note" aria-live="polite">
          {tip ?? (
            <>
              {sizing === "content-box" ? (
                <>
                  <b>content-box:</b> width {width} + padding {horiz(padding)} + border {horiz(border)} = <b>{outer}px</b> wide.
                </>
              ) : (
                <>
                  <b>border-box:</b> padding and border fit inside width {width}, so the box stays <b>{outer}px</b> and the content shrinks to {content}px.
                </>
              )}{" "}
              With margin it takes {total}px of space.
            </>
          )}
        </p>
      </div>

      <div className="bmi-col">
        <div className="bmi-row">
          <div className="bmi-seg" role="group" aria-label="Preview">
            <button type="button" className={xray ? "on" : ""} aria-pressed={xray} onClick={() => setXray(true)}>X-ray</button>
            <button type="button" className={!xray ? "on" : ""} aria-pressed={!xray} onClick={() => setXray(false)}>Real look</button>
          </div>
          <button type="button" className="bmi-reset" onClick={reset}>Reset</button>
        </div>
        <div className="bmi-prev">
          <div className={`bmi-mwrap ${xray ? "is-xray" : ""}`}>
            <div
              className={`bmi-real ${xray ? "is-xray" : ""}`}
              style={{
                boxSizing: sizing,
                width,
                lineHeight: `${height}px`,
                margin: shorthand(margin),
                padding: shorthand(padding),
                borderWidth: shorthand(border),
              }}
            >
              {label}
            </div>
          </div>
        </div>
        <div className="bmi-code">
          <button type="button" className="bmi-copy" onClick={copy}>{copied || "Copy"}</button>
          <pre>{code}</pre>
        </div>
      </div>
    </div>
  );
}

const CSS = `
.bmi{--M:#f9cb9c;--B:#ffe08a;--P:#b6d7a8;--C:#9fc5e8;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px;width:min(760px,92vw);padding:18px;border-radius:22px;background:#fbfaf6;color:#141414;font-family:ui-sans-serif,system-ui,"Segoe UI",sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.35);text-align:left}
.bmi *{box-sizing:border-box}
.bmi-col{display:flex;flex-direction:column;gap:12px;min-width:0}
.bmi-dt{font:600 12px ui-monospace,SFMono-Regular,Menlo,monospace;user-select:none;-webkit-user-select:none}
.bmi-lay{position:relative;padding:24px 36px;border-radius:5px;text-align:center;transition:box-shadow .15s}
.bmi-lay.is-hot,.bmi-core.is-hot{box-shadow:inset 0 0 0 2px #141414}
.bmi-margin{background:var(--M);border:1px dashed #d9893f}
.bmi-border{background:var(--B)}
.bmi-padding{background:var(--P)}
.bmi-lab{position:absolute;left:6px;top:4px;font:600 10px ui-sans-serif,system-ui,sans-serif;color:rgba(0,0,0,.55)}
.bmi-core{display:flex;align-items:center;justify-content:center;gap:4px;background:var(--C);padding:14px 6px;border-radius:3px}
.bmi-v{position:absolute;min-width:26px;padding:2px 5px;border:0;border-radius:5px;background:transparent;color:#222;font:inherit;cursor:ew-resize;touch-action:none}
.bmi-core .bmi-v{position:static}
.bmi-v:hover,.bmi-v:active{background:#141414;color:#fff}
.bmi-v:focus-visible,.bmi button:focus-visible{outline:3px solid #2e5bff;outline-offset:2px}
.bmi-v.t{top:4px;left:50%;transform:translateX(-50%)}
.bmi-v.b{bottom:4px;left:50%;transform:translateX(-50%)}
.bmi-v.l{left:6px;top:50%;transform:translateY(-50%)}
.bmi-v.r{right:6px;top:50%;transform:translateY(-50%)}
.bmi-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
.bmi-seg{display:inline-flex;gap:3px;padding:3px;border-radius:999px;background:#ebe7df}
.bmi-seg button,.bmi-reset{min-height:34px;padding:6px 12px;border:0;border-radius:999px;background:transparent;color:#141414;font:600 13px ui-sans-serif,system-ui,sans-serif;cursor:pointer}
.bmi-seg button.on{background:#141414;color:#fff}
.bmi-reset{background:#ebe7df}
.bmi-note{margin:0;min-height:62px;padding:10px 12px;border-radius:12px;background:#eef3ff;color:#1d3a8a;font-size:13.5px;line-height:1.45}
.bmi-note b{color:#0d1f5c}
.bmi-prev{display:flex;align-items:center;justify-content:center;min-height:190px;overflow:hidden;border-radius:14px;background:repeating-linear-gradient(45deg,#f1ede5 0 10px,#faf8f3 10px 20px)}
.bmi-mwrap{display:inline-block;transition:background .2s}
.bmi-mwrap.is-xray{background:var(--M)}
.bmi-real{border-style:solid;border-color:#141414;border-radius:10px;background:#ff5a36;color:#fff;font:700 16px ui-sans-serif,system-ui,sans-serif;text-align:center;transition:all .18s;white-space:nowrap;overflow:hidden}
.bmi-real.is-xray{border-color:#e6b800;background:linear-gradient(var(--C),var(--C)) content-box,var(--P);color:#222}
.bmi-code{position:relative}
.bmi-code pre{margin:0;padding:12px 14px;border-radius:12px;background:#141414;color:#e9eef5;font:12.5px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;overflow-x:auto;white-space:pre}
.bmi-copy{position:absolute;right:8px;top:8px;padding:5px 10px;border:0;border-radius:8px;background:rgba(255,255,255,.14);color:#fff;font:600 12px ui-sans-serif,system-ui,sans-serif;cursor:pointer}
@media (max-width:640px){.bmi{grid-template-columns:minmax(0,1fr);padding:12px}.bmi-lay{padding:22px 30px}}
@media (prefers-reduced-motion:reduce){.bmi *{transition:none!important}}
`;
