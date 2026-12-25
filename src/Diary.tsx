import { useState } from "react";
import type React from "react";
import { Icon } from "./icons";
import { shrink } from "./Decor";

export const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const prefix: Record<string, string[]> = { deen: ["pray", "deen"], habits: ["habit"], routines: ["step"], journal: ["journal"], sleep: ["bed", "wake"], mood: ["mood"], period: ["flow", "sym"], academics: ["study"] };
export const filled = (id: string, vals: Record<string, string>, day: string) => (prefix[id] ?? []).some(p => Object.entries(vals).some(([k, v]) => v && (k === `${p}|${day}` || k.startsWith(`${p}|${day}|`))));

export type Look = { text?: string; x?: number; y?: number; w?: number }; // picture offset and width in px
export type MonthLook = { title?: string; tx?: number; ty?: number; px?: number; py?: number; w?: number };

// drags an element while editing and saves where it was left
const drag = (on: boolean, x: number, y: number, done: (x: number, y: number) => void) => ({
  "data-drag": on || undefined,
  style: { transform: `translate(${x}px,${y}px)`, touchAction: on ? "none" : "auto", cursor: on ? "move" : "auto" } as const,
  onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
    if (!on) return;
    const el = e.currentTarget, sx = e.clientX - x, sy = e.clientY - y;
    el.setPointerCapture(e.pointerId);
    el.onpointermove = m => { el.style.transform = `translate(${m.clientX - sx}px,${m.clientY - sy}px)`; };
    el.onpointerup = u => { el.onpointermove = el.onpointerup = null; done(u.clientX - sx, u.clientY - sy); };
  },
});

export function MonthPage({ pic, set, look, setLook }: { pic?: string; set: (p?: string) => void; look: MonthLook; setLook: (l: MonthLook) => void }) {
  const [edit, setEdit] = useState(false);
  const name = months[new Date().getMonth()], w = look.w ?? 280;
  const title = drag(edit, look.tx ?? 0, look.ty ?? 0, (tx, ty) => setLook({ ...look, tx, ty }));
  const image = drag(edit, look.px ?? 0, look.py ?? 0, (px, py) => setLook({ ...look, px, py }));
  return <div className="monthpage">
    <button className="edit headedit" aria-label={edit ? "Done" : "Edit"} onClick={() => setEdit(!edit)}><Icon name={edit ? "done" : "edit"} /></button>
    <h2 {...title}>{look.title?.trim() || name}</h2>
    {pic && <img src={pic} alt={name + " page"} draggable={false} {...image} style={{ ...image.style, width: w }} />}
    {edit && <div className="monthtools">
      <input type="text" aria-label="Page text" placeholder={name + " (type your own words)"} value={look.title ?? ""} onChange={e => setLook({ ...look, title: e.target.value })} />
      <div className="chips"><label className="pick">{pic ? "Change picture" : "Choose picture"}<input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; if (f) try { set(await shrink(f)); } catch { alert("That picture couldn’t be opened."); } }} /></label>
        {pic && <><button onClick={() => setLook({ ...look, w: Math.max(100, w - 30) })}>Smaller</button><button onClick={() => setLook({ ...look, w: Math.min(340, w + 30) })}>Bigger</button><button onClick={() => set(undefined)}>Delete picture</button></>}
        <button onClick={() => setLook({})}>Reset</button></div>
      <small>Drag the words or the picture to move them.</small></div>}
  </div>;
}
