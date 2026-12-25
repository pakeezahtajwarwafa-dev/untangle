import { useState } from "react";
import { shrink } from "./Decor";
import { Icon } from "./icons";

export const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const prefix: Record<string, string[]> = { deen: ["pray", "deen"], habits: ["habit"], routines: ["step"], journal: ["journal"], sleep: ["bed", "wake"], mood: ["mood"], period: ["flow", "sym"], academics: ["study"] };
export const filled = (id: string, vals: Record<string, string>, day: string) => (prefix[id] ?? []).some(p => Object.entries(vals).some(([k, v]) => v && (k === `${p}|${day}` || k.startsWith(`${p}|${day}|`))));

export function MonthPage({ pic, set }: { pic?: string; set: (p?: string) => void }) {
  const [edit, setEdit] = useState(false);
  const name = months[new Date().getMonth()];
  return <div className="monthpage">
    <button className="edit headedit" aria-label={edit ? "Done" : "Edit"} onClick={() => setEdit(!edit)}><Icon name={edit ? "done" : "edit"} /></button>
    {pic ? <img src={pic} alt={name + " page"} /> : <h2>{name}</h2>}
    {edit && <div className="chips"><label className="pick">Choose picture<input type="file" accept="image/*" onChange={async e => { const f = e.target.files?.[0]; if (f) try { set(await shrink(f)); } catch { alert("That picture couldn’t be opened."); } }} /></label>
      {pic && <button onClick={() => set(undefined)}>Delete picture</button>}</div>}
  </div>;
}
