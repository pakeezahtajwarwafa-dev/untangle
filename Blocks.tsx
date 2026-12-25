import { useState } from "react";
import { Lab } from "./lab";

const key = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const id = () => Math.random().toString(36).slice(2);

export default function Blocks({ lab, set }: { lab: Lab; set: (l: Lab) => void }) {
  const [date, setDate] = useState(() => new Date());
  const [asked, setAsked] = useState("");
  const put = (p: Partial<Lab>) => set({ ...lab, ...p });
  const k = key(date);
  const shift = (n: number) => { const d = new Date(date); d.setDate(d.getDate() + n); setDate(d); };
  // deleting needs a second tap
  const sure = (what: string, go: () => void) => () => { if (asked === what) { go(); setAsked(""); } else setAsked(what); };
  const choices = lab.mode === "tick" ? [{ id: "yes", name: "✓ Done", color: "" }, { id: "no", name: "✕ Not done", color: "" }] : lab.statuses;
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(date); d.setDate(d.getDate() - 6 + i); return d; });
  const values = week.map(d => lab.nums[key(d)]);
  const max = Math.max(1, ...values.map(v => v ?? 0));
  const x = (i: number) => 25 + i * 45, y = (v: number) => 110 - (v / max) * 90;
  const width = lab.table[0].length;

  return <>
    <div className="row"><button aria-label="Previous day" onClick={() => shift(-1)}>‹</button>
      <b>{date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" })}</b>
      <button aria-label="Next day" onClick={() => shift(1)}>›</button></div>

    <section className="card"><h2>Tracker</h2>
      <label>Track with <select value={lab.mode} onChange={e => put({ mode: e.target.value as Lab["mode"] })}>
        <option value="colour">Colour code</option><option value="tick">Tick and cross</option></select></label>
      {lab.cols.map(c => {
        const mark = choices.find(s => s.id === lab.marks[`${k}|${c.id}`]);
        return <div className="row" key={c.id}>
          <input aria-label="Name" value={c.name} onChange={e => put({ cols: lab.cols.map(o => o.id === c.id ? { ...o, name: e.target.value } : o) })} />
          <select aria-label={"Status of " + c.name} value={mark?.id ?? ""} style={mark?.color ? { background: mark.color, color: "#222" } : undefined}
            onChange={e => put({ marks: { ...lab.marks, [`${k}|${c.id}`]: e.target.value } })}>
            <option value="">Not marked</option>{choices.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          <button onClick={sure(c.id, () => put({ cols: lab.cols.filter(o => o.id !== c.id), marks: Object.fromEntries(Object.entries(lab.marks).filter(([m]) => !m.endsWith("|" + c.id))) }))}>
            {asked === c.id ? "Delete entries?" : "×"}</button>
        </div>;
      })}
      <button onClick={() => put({ cols: [...lab.cols, { id: id(), name: "New item" }] })}>+ Add item</button>
      {lab.mode === "colour" && <details><summary>Colour meanings</summary>
        {lab.statuses.map(s => {
          const edit = (p: object) => put({ statuses: lab.statuses.map(o => o.id === s.id ? { ...o, ...p } : o) });
          return <div className="row" key={s.id}><input aria-label="Meaning" value={s.name} onChange={e => edit({ name: e.target.value })} />
            <input type="color" aria-label={"Colour for " + s.name} value={s.color} onChange={e => edit({ color: e.target.value })} /></div>;
        })}
        <button onClick={() => put({ statuses: [...lab.statuses, { id: id(), name: "New meaning", color: "#c7e4f7" }] })}>+ Add colour</button>
      </details>}
    </section>

    <section className="card"><h2>Table</h2>
      <div className="scroll"><table><tbody>{lab.table.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>
        <input aria-label={`Row ${i + 1}, column ${j + 1}`} value={v} onChange={e => put({ table: lab.table.map((a, m) => a.map((b, n) => m === i && n === j ? e.target.value : b)) })} />
      </td>)}</tr>)}</tbody></table></div>
      <button onClick={() => put({ table: [...lab.table, Array(width).fill("")] })}>+ Row</button>{" "}
      <button onClick={() => put({ table: lab.table.map(r => [...r, ""]) })}>+ Column</button>{" "}
      {lab.table.length > 1 && <button onClick={sure("row", () => put({ table: lab.table.slice(0, -1) }))}>{asked === "row" ? "Delete last row?" : "− Row"}</button>}{" "}
      {width > 1 && <button onClick={sure("col", () => put({ table: lab.table.map(r => r.slice(0, -1)) }))}>{asked === "col" ? "Delete last column?" : "− Column"}</button>}
    </section>

    <section className="card"><h2>Text</h2>
      <textarea aria-label="Text" rows={4} value={lab.text} onChange={e => put({ text: e.target.value })} /></section>

    <section className="card"><h2>Chart</h2>
      <label>Number for this day <input type="number" min="0" inputMode="decimal" value={lab.nums[k] ?? ""}
        onChange={e => { const nums = { ...lab.nums }; if (e.target.value === "") delete nums[k]; else nums[k] = Math.max(0, Number(e.target.value)); put({ nums }); }} /></label>
      <button onClick={() => put({ chart: lab.chart === "bar" ? "line" : "bar" })}>Show as {lab.chart === "bar" ? "line graph" : "bar chart"}</button>
      <svg viewBox="0 0 320 135" width="100%" fill="currentColor" fontSize="11" textAnchor="middle" role="img" aria-label="Last seven days">
        {lab.chart === "line" && <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={values.flatMap((v, i) => v === undefined ? [] : [`${x(i)},${y(v)}`]).join(" ")} />}
        {values.map((v, i) => <g key={i}>
          {v !== undefined && (lab.chart === "bar" ? <rect x={x(i) - 13} y={y(v)} width="26" height={110 - y(v)} fill="var(--accent)" /> : <circle cx={x(i)} cy={y(v)} r="4" fill="var(--accent)" />)}
          {v !== undefined && <text x={x(i)} y={y(v) - 7}>{v}</text>}
          <text x={x(i)} y="128">{week[i].getDate()}</text></g>)}
      </svg>
    </section>
  </>;
}
