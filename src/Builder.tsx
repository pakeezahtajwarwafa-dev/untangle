import { Icon } from "./icons";
import { Empty } from "./Bits";
import { useState } from "react";
import { shrink } from "./Decor";

export type Block = { title?: string; id: string; type: "text" | "list" | "table" | "tracker" | "chart" | "pic"; text: string; font: string; size: number; bold: boolean; italic: boolean; kind: "bullet" | "check" | "number"; rows: string[][]; marks: Record<string, string> };
export type Page = { id: string; name: string; template: boolean; blocks: Block[] };
const id = () => Math.random().toString(36).slice(2);
const make = (type: Block["type"]): Block => ({ id: id(), type, text: "", font: "system-ui", size: 16, bold: false, italic: false, kind: "check", marks: {}, rows: type === "table" ? [["", ""], ["", ""]] : [["", ""]] });
// a copy keeps the layout and labels; blank also clears what was filled in
const copy = (b: Block, blank = false): Block => ({ ...b, id: id(), marks: blank ? {} : { ...b.marks }, text: blank ? "" : b.text,
  rows: b.rows.map((r, i) => r.map((c, j) => blank && ((b.type === "table" && i > 0) || (b.type === "chart" && j > 0) || (b.type === "list" && j > 0)) ? "" : c)) });

export default function Builder({ pages, set, open, added }: { added: string[]; pages: Page[]; set: (p: Page[]) => void; open: string }) {
  const [asked, setAsked] = useState("");
  const page = pages.find(p => p.id === open);
  // an empty new page opens for designing; any page with blocks opens ready to fill in
  const [editing, setEditing] = useState(() => !page?.blocks.length);
  const sure = (what: string, go: () => void) => () => { if (asked === what) { go(); setAsked(""); } else setAsked(what); };
  const add = (p: Page) => { set([...pages, p]); location.hash = "p-" + p.id; };

  if (!page) return <>
    <button onClick={() => add({ id: id(), name: "My page", template: false, blocks: [] })}>+ New blank page</button>
    {["My pages", "My templates"].map(h => { const t = h === "My templates"; return <section key={h}><h2>{h}</h2>
      {pages.filter(p => p.template === t).map(p => <div className="row card" key={p.id}><a className="grow" href={"#p-" + p.id}>{p.name}</a>
        <button onClick={sure(p.id, () => set(pages.filter(o => o.id !== p.id)))}>{asked === p.id ? "Delete for good?" : "×"}</button></div>)}</section>; })}
  </>;

  const update = (p: Partial<Page>) => set(pages.map(o => o.id === page.id ? { ...o, ...p } : o));
  const blocks = page.blocks;
  return <>
    {!editing ? ((!page.template || added.includes(page.id)) && <button className="edit headedit" aria-label="Edit" onClick={() => setEditing(true)}><Icon name="edit" /></button>) : <div className="chips"><input aria-label="Page name" value={page.name} onChange={e => update({ name: e.target.value })} />
    <button className="edit headedit" data-editing aria-label="Done" onClick={() => setEditing(false)}><Icon name="done" /></button>
    {!page.template && <button onClick={() => { update({ template: true }); setEditing(false); setAsked("saved"); }}>Save as template</button>}</div>}
    {asked === "saved" && <p role="status">Saved. You’ll find it under Templates, in My saved templates.</p>}
    {editing && <button onClick={sure("page", () => { set(pages.filter(o => o.id !== page.id)); location.hash = "planners"; })}>{asked === "page" ? "Delete this page for good?" : "Delete page"}</button>}
    {!editing && !blocks.length && <Empty icon="edit" text="A fresh page. Write or add a picture." action="Start this page" onClick={() => setEditing(true)} />}
    <div className={editing || !blocks.length ? "" : "card"}>
    {blocks.map((b, n) => {
      const edit = (p: Partial<Block>) => update({ blocks: blocks.map(o => o.id === b.id ? { ...o, ...p } : o) });
      const cell = (i: number, j: number, value: string) => edit({ rows: b.rows.map((r, a) => a === i ? r.map((c, k) => k === j ? value : c) : r) });
      const move = (d: number) => { const l = [...blocks]; [l[n], l[n + d]] = [l[n + d], l[n]]; update({ blocks: l }); };
      const look = { fontFamily: b.font, fontSize: b.size, fontWeight: b.bold ? 700 : 400, fontStyle: b.italic ? "italic" : "normal" };
      const input = (i: number, j: number, label: string, type = "text") => <input type={type} aria-label={label} placeholder={label} value={b.rows[i][j]} style={look} onChange={e => cell(i, j, e.target.value)} />;
      const nums = b.rows.map(r => Number(r[1]) || 0), max = Math.max(1, ...nums), y = (v: number) => 90 - v / max * 80, x = (i: number) => (i + .5) * 300 / nums.length;
      return <section className={editing ? "card" : "part"} key={b.id}>
        {editing ? <input type="text" className="title" aria-label="Block title" placeholder={"Title for this " + b.type} value={b.title ?? ""} onChange={e => edit({ title: e.target.value })} /> : b.title && <h2>{b.title}</h2>}
        {editing && (b.type === "text" || b.type === "list" || b.type === "table") && <div className="chips">
          <select aria-label="Font" value={b.font} onChange={e => edit({ font: e.target.value })}><option value="system-ui">Plain</option><option value="serif">Serif</option><option value="cursive">Handwritten</option><option value="monospace">Typewriter</option></select>
          <select aria-label="Size" value={b.size} onChange={e => edit({ size: Number(e.target.value) })}>{[14, 16, 20, 24, 32].map(s => <option key={s}>{s}</option>)}</select>
          <button aria-pressed={b.bold} onClick={() => edit({ bold: !b.bold })}><b>B</b></button><button aria-pressed={b.italic} onClick={() => edit({ italic: !b.italic })}><i>I</i></button>
          {b.type === "list" && <select aria-label="List style" value={b.kind} onChange={e => edit({ kind: e.target.value as Block["kind"] })}><option value="check">Checkboxes</option><option value="bullet">Bullets</option><option value="number">Numbers</option></select>}</div>}
        {b.type === "pic" && <>
          {b.text && <img src={b.text} alt="" draggable={false} data-drag={editing || undefined} style={{ width: b.size > 40 ? b.size : 220, maxWidth: "100%", transform: `translate(${b.marks.x || 0}px,${b.marks.y || 0}px)`, touchAction: editing ? "none" : "auto" }}
            onPointerDown={e => { if (!editing) return; const el = e.currentTarget, sx = e.clientX - Number(b.marks.x || 0), sy = e.clientY - Number(b.marks.y || 0); el.setPointerCapture(e.pointerId);
              el.onpointermove = m => { el.style.transform = `translate(${m.clientX - sx}px,${m.clientY - sy}px)`; };
              el.onpointerup = u => { el.onpointermove = el.onpointerup = null; edit({ marks: { x: String(u.clientX - sx), y: String(u.clientY - sy) } }); }; }} />}
          {editing && <div className="chips"><label className="pick">{b.text ? "Change picture" : "Add picture"}<input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; if (f) edit({ text: await shrink(f), size: 220 }); }} /></label>
            {b.text && <><button onClick={() => edit({ size: Math.max(80, (b.size > 40 ? b.size : 220) - 30) })}>Smaller</button><button onClick={() => edit({ size: Math.min(330, (b.size > 40 ? b.size : 220) + 30) })}>Bigger</button></>}</div>}
        </>}
        {b.type === "text" && <textarea rows={3} aria-label="Text" value={b.text} style={look} onChange={e => edit({ text: e.target.value })} />}
        {(b.type === "list" || b.type === "tracker" || b.type === "chart") && b.rows.map((r, i) => <div className="row" key={i}>
          {b.type === "list" && (b.kind === "check" ? <input type="checkbox" aria-label="Done" checked={r[1] === "1"} onChange={e => cell(i, 1, e.target.checked ? "1" : "")} /> : <span>{b.kind === "bullet" ? "•" : i + 1 + "."}</span>)}
          {editing ? input(i, 0, b.type === "chart" ? "Label" : "Item") : <span className="grow" style={look}>{r[0]}</span>}
          {b.type === "chart" && input(i, 1, "Number", "number")}
          {b.type === "tracker" && (() => { const d = new Date().toDateString() + "|" + i; return <select aria-label="Status" value={b.marks[d] ?? ""} style={{ background: ({ Done: "#cdeccb", Partly: "#fdeeb0", Missed: "#f8c9cd" } as Record<string, string>)[b.marks[d]], color: b.marks[d] ? "#222" : undefined }} onChange={e => edit({ marks: { ...b.marks, [d]: e.target.value } })}><option value="">Today</option><option>Done</option><option>Partly</option><option>Missed</option></select>; })()}
        </div>)}
        {b.type === "table" && <div className="scroll"><table><tbody>{b.rows.map((r, i) => <tr key={i}>{r.map((_, j) => <td key={j}>{i === 0 && !editing ? <b style={look}>{b.rows[i][j]}</b> : input(i, j, i ? "" : "Heading")}</td>)}</tr>)}</tbody></table></div>}
        {b.type === "chart" && <><svg viewBox="0 0 300 108" width="100%" fill="currentColor" fontSize="10" textAnchor="middle" role="img" aria-label="Chart">
          {b.text === "line" && <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={nums.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />}
          {nums.map((v, i) => <g key={i}>{b.text === "line" ? <circle cx={x(i)} cy={y(v)} r="3" fill="var(--accent)" /> : <rect x={x(i) - 100 / nums.length} y={y(v)} width={200 / nums.length} height={90 - y(v)} fill="var(--accent)" />}<text x={x(i)} y="104">{b.rows[i][0]}</text></g>)}</svg>
          <button onClick={() => edit({ text: b.text === "line" ? "" : "line" })}>{b.text === "line" ? "Bar chart" : "Line graph"}</button></>}
        {editing && <div className="chips">
          {b.type !== "text" && b.type !== "pic" && <button onClick={() => edit({ rows: [...b.rows, b.rows[0].map(() => "")] })}>+ Row</button>}
          {b.type !== "text" && b.rows.length > 1 && <button onClick={sure("r" + b.id, () => edit({ rows: b.rows.slice(0, -1), marks: Object.fromEntries(Object.entries(b.marks).filter(([k]) => !k.endsWith("|" + (b.rows.length - 1)))) }))}>{asked === "r" + b.id ? "Delete last row?" : "− Row"}</button>}
          {b.type === "table" && <button onClick={() => edit({ rows: b.rows.map(r => [...r, ""]) })}>+ Column</button>}
          {b.type === "table" && b.rows[0].length > 1 && <button onClick={sure("c" + b.id, () => edit({ rows: b.rows.map(r => r.slice(0, -1)) }))}>{asked === "c" + b.id ? "Delete last column?" : "− Column"}</button>}
          {n > 0 && <button aria-label="Move up" onClick={() => move(-1)}>↑</button>}{n < blocks.length - 1 && <button aria-label="Move down" onClick={() => move(1)}>↓</button>}
          <button onClick={() => update({ blocks: [...blocks.slice(0, n + 1), copy(b), ...blocks.slice(n + 1)] })}>Copy</button>
          <button onClick={sure(b.id, () => update({ blocks: blocks.filter(o => o.id !== b.id) }))}>{asked === b.id ? "Delete block?" : "Delete"}</button></div>}
      </section>;
    })}
    </div>
    {editing && <section className="card"><h2>Add a block</h2><div className="chips">{(["text", "pic", "list", "table", "tracker", "chart"] as const).map(t => <button key={t} onClick={() => update({ blocks: [...blocks, make(t)] })}>{t === "pic" ? "Picture" : t[0].toUpperCase() + t.slice(1)}</button>)}</div></section>}
  </>;
}
