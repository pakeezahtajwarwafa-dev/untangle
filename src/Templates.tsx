import { Icon } from "./icons";
import { DatePick, Empty } from "./Bits";
import { useState } from "react";

export type Store = { vals: Record<string, string>; lists: Record<string, string[]> };
type Task = { id: string; text: string; done: boolean };
type Days = Record<string, { top: Task[]; todos: Task[] }>;
type P = { canEdit?: boolean; s: Store; set: (s: Store) => void; days: Days; setDays: (d: Days, s?: Store) => void };
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export const names: Record<string, string> = { deen: "Daily deen", habits: "Habits", routines: "My routines", journal: "Journal", sleep: "Sleep", mood: "Mood", week: "Weekly planner", weekreview: "Weekly review", month: "Monthly planner", monthreview: "Monthly review", period: "Period", finance: "Finance", academics: "Academics", hobbies: "Hobbies" };
export const moodInk = (m: string) => (({ "#cdeccb": "#8a9a6b", "#c7e4f7": "#7593ab", "#f8c9cd": "#b5706a", "#e3d8f7": "#8d7ba3" }) as Record<string, string>)[moods[m]] ?? "#a58a5c";
const hues = ["#cdeccb", "#c7e4f7", "#fdeeb0", "#f8c9cd", "#e3d8f7", "#ffd9b5"];
const statuses = ["On time", "Late hour", "Qada", "Missed", "Period break"];
const defaults = ["#cdeccb", "#fdeeb0", "#ffd9b5", "#f8c9cd", "#e3d8f7"];
export const moods: Record<string, string> = { Happy: hues[0], Excited: hues[0], Active: hues[0], Calm: hues[0], Sad: hues[1], Crying: hues[1], Low: hues[1], Depressed: hues[1], Disappointed: hues[1], Angry: hues[3], Anxious: hues[3], Stressed: hues[3], Exhausted: hues[4], Bored: hues[4] };

export default function Template({ name, s, set, days, setDays, canEdit }: P & { name: string }) {
  const [date, setDate] = useState(() => new Date());
  const [asked, setAsked] = useState("");
  const [span, setSpan] = useState(7);
  const [line, setLine] = useState(false);
  const [editing, setEditing] = useState(false);
  const day = key(date);
  const v = (k: string) => s.vals[k] ?? "";
  const put = (k: string, x: string) => set({ ...s, vals: { ...s.vals, [k]: x } });
  const shift = (n: number) => { const d = new Date(date); if (name.startsWith("month")) d.setMonth(d.getMonth() + n, 1); else if (name === "period") d.setFullYear(d.getFullYear() + n); else d.setDate(d.getDate() + (name.startsWith("week") ? 7 * n : n)); setDate(d); };
  const start = new Date(date); start.setDate(start.getDate() - (start.getDay() + 1) % 7); // weeks run Saturday to Friday
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d; });
  const wk = key(start), mk = `${date.getFullYear()}-${date.getMonth() + 1}`;
  const area = (k: string, label: string) => <section className="card" key={k}><h2>{label}</h2><textarea rows={3} aria-label={label} value={v(k)} onChange={e => put(k, e.target.value)} /></section>;
  const lines = (k: string) => v(k).split("\n").filter(Boolean);
  const field = (k: string, type: string, label: string) => <input type={type} aria-label={label} value={v(k)} onChange={e => put(k, e.target.value)} />;
  const inMonth = Array.from({ length: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() }, (_, i) => new Date(date.getFullYear(), date.getMonth(), i + 1));
  const month = date.toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  const list = (id: string, start: string[]) => s.lists[id] ?? start;
  const setList = (id: string, l: string[]) => set({ ...s, lists: { ...s.lists, [id]: l } });
  // items are stored by name, so a name is added or removed, never silently renamed
  const items = (id: string, start: string[], row: (item: string, i: number) => JSX.Element) => {
    const l = list(id, start);
    return <>
      {l.map((item, i) => <div className="row" key={item}>{row(item, i)}
        <button className={/^(habits$|hobbies$|routine\||ac\|)/.test(id) ? "rm" : undefined} aria-label={"Remove " + item} onClick={() => { if (asked === id + item) setList(id, l.filter(x => x !== item)); else setAsked(id + item); }}>{asked === id + item ? "Remove?" : "×"}</button></div>)}
      <input placeholder="Add and press Enter" aria-label="Add an item" onKeyDown={e => {
        const t = e.currentTarget.value.trim();
        if (e.key === "Enter" && t && !l.includes(t)) { setList(id, [...l, t]); e.currentTarget.value = ""; }
      }} />
    </>;
  };
  const check = (k: string, label: string) => <label className="grow"><input type="checkbox" checked={v(k) === "1"} onChange={e => put(k, e.target.checked ? "1" : "")} /> {label}</label>;

  // renaming changes only the label shown, so earlier entries stay attached
  const label = (x: string) => v(`label|${name}|${x}`) || x;
  const prayerStart = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha", "Tahajjud"], extraStart = ["Quran", "Hadith", "Wazifa", "Fasting"];
  const habitStart = ["Drink water", "Exercise", "Read"], symStart = ["Cramps", "Headache", "Bloating", "Tired"];
  const wrStart = ["What went well", "What didn’t", "Next week’s focus"], mrStart = ["What went well", "What was hard", "Next month’s focus"];
  const editable: [string, string, string[]][] = ({
    deen: [["col|prayers", "Prayers", prayerStart], ["col|deen", "Daily items", extraStart]],
    habits: [["habits", "Habits", habitStart]], period: [["col|sym", "Symptoms", symStart]], hobbies: [["hobbies", "Hobbies", []]], mood: [["moods", "Your own moods", []]],
    weekreview: [["col|wr", "Questions", wrStart]], monthreview: [["col|mr", "Questions", mrStart]],
    routines: ["Daily", "Skincare", "Haircare", "Fitness", "Diet"].map(x => ["routine|" + x, x, []]),
    academics: ["Subjects", "Assignments", "Exams", "Projects", "Research", "Skill learning"].map(x => ["ac|" + x, x, []]),
  } as Record<string, [string, string, string[]][]>)[name] ?? [];
  const reset = () => set({
    vals: Object.fromEntries(Object.entries(s.vals).filter(([k]) => !k.startsWith(`label|${name}|`) && !k.startsWith(`hue|${name}|`) && k !== "title|" + name && k !== "style|" + name)),
    lists: Object.fromEntries(Object.entries(s.lists).filter(([k]) => !editable.some(e => e[0] === k))),
  });
  const editor = <>
    <section className="card"><h2>Title</h2><input type="text" aria-label="Title" placeholder={names[name]} value={v("title|" + name)} onChange={e => put("title|" + name, e.target.value)} />
      {name === "deen" && <label>Track prayers with <select value={v("style|deen")} onChange={e => put("style|deen", e.target.value)}><option value="">Colour code</option><option value="tick">Tick and cross</option></select></label>}</section>
    {editable.map(([lid, heading, start]) => { const l = list(lid, start); const move = (i: number, d: number) => { const n = [...l]; [n[i], n[i + d]] = [n[i + d], n[i]]; setList(lid, n); }; return <section className="card" key={lid}><h2>{heading}</h2>
      {l.map((x, i) => <div className="row" key={x}><input type="text" aria-label={"Name of " + x} value={v(`label|${name}|${x}`) || x} onChange={e => put(`label|${name}|${x}`, e.target.value)} />
        {name === "habits" && <input type="color" aria-label={"Colour for " + x} value={v(`hue|${name}|${x}`) || hues[i % 6]} onChange={e => put(`hue|${name}|${x}`, e.target.value)} />}
        <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button><button aria-label="Move down" disabled={i === l.length - 1} onClick={() => move(i, 1)}>↓</button>
        <button onClick={() => { if (asked === lid + x) setList(lid, l.filter(y => y !== x)); else setAsked(lid + x); }}>{asked === lid + x ? "Remove?" : "×"}</button></div>)}
      <input type="text" placeholder="Add and press Enter" aria-label={"Add to " + heading} onKeyDown={e => { const t = e.currentTarget.value.trim(); if (e.key === "Enter" && t && !l.includes(t)) { setList(lid, [...l, t]); e.currentTarget.value = ""; } }} /></section>; })}
    <button onClick={() => { if (asked === "reset") { reset(); setAsked(""); } else setAsked("reset"); }}>{asked === "reset" ? "Reset names and layout?" : "Reset to original"}</button>
  </>;

  let body: JSX.Element;
  if (name === "deen") {
    const prayers = list("col|prayers", prayerStart), tick = v("style|deen") === "tick";
    const colour = (x: string) => v("colour|" + x) || defaults[statuses.indexOf(x)];
    const style = (x: string) => x ? { background: colour(x), color: "#222" } : undefined;
    const at = (d: Date, p: string) => v(`pray|${key(d)}|${p}`) || (v(`flow|${key(d)}`) ? "Period break" : "");
    const extra = list("col|deen", extraStart);
    const missed = Object.entries(s.vals).filter(([k, x]) => k.startsWith("pray|") && x === "Missed").length;
    body = <>
      <section className="card"><h2>Prayers</h2>{prayers.map(p => { const k = `pray|${day}|${p}`; return <div className="row" key={p}><span>{label(p)}</span>
        {(() => { const all = tick ? ["", "On time", "Missed", "Period break"] : ["", ...statuses], x = at(date, p);
          return <button className="pill" aria-label={`${label(p)}: ${x || "not marked"}. Tap to change`} style={style(x)} onClick={() => put(k, all[(all.indexOf(v(k) || x) + 1) % all.length])}>{tick && x === "On time" ? "✓ Done" : tick && x === "Missed" ? "✕ Missed" : x || "Tap to mark"}</button>; })()}</div>; })}
        <details><summary>Choose your colours</summary>{statuses.map(x => <div className="row" key={x}><span>{x}</span><input type="color" aria-label={x} value={colour(x)} onChange={e => put("colour|" + x, e.target.value)} /></div>)}</details></section>
      <section className="card">{extra.map(x => <div key={x}>{check(`deen|${day}|${x}`, label(x))}</div>)}</section>
      <section className="card"><div className="row"><span>Qada to make up</span><span><button aria-label="One less" onClick={() => put("qada", String(Math.max(-missed, Number(v("qada")) - 1)))}>−</button> <b>{Math.max(0, missed + Number(v("qada")))}</b> <button aria-label="One more" onClick={() => put("qada", String(Number(v("qada")) + 1))}>+</button></span></div>
        <div className="row"><button onClick={() => put("tasbih", String(Number(v("tasbih")) + 1))}>Tasbih: {Number(v("tasbih"))}</button><button onClick={() => put("tasbih", "0")}>Reset</button></div></section>
      <section className="card full"><h2>{month}</h2><div className="scroll"><table className="grid"><thead><tr><th />{[...prayers, ...extra].map(p => <th key={p}>{label(p).slice(0, 2)}</th>)}</tr></thead>
        <tbody>{inMonth.map(d => <tr key={d.getDate()}><th>{d.getDate()}</th>{prayers.map(p => { const x = at(d, p); return <td key={p} style={style(x)} title={x}>{x[0]}</td>; })}{extra.map(e => <td key={e}>{v(`deen|${key(d)}|${e}`) ? "✓" : ""}</td>)}</tr>)}</tbody></table></div>
        <p>Quran days: {inMonth.filter(d => v(`deen|${key(d)}|Quran`)).length}</p>
        <small>O on time, L late hour, Q qada, M missed, P period break</small></section>
    </>;
  } else if (name === "habits") {
    body = list("habits", habitStart).length === 0 ? <Empty icon="habits" text="Start with one small habit." action="+ Add a habit" onClick={() => setList("habits", ["My habit"])} /> : <section className="card"><h2>{month}</h2>{items("habits", habitStart, (h, i) => <div className="grow"><b>{label(h)}</b>
      <div className="days habitdays">{inMonth.map(d => { const k = `habit|${key(d)}|${h}`, on = v(k) === "1"; return <button key={d.getDate()} className={key(d) === key(new Date()) ? "now" : ""} aria-pressed={on} style={on ? { background: v(`hue|habits|${h}`) || hues[i % 6], color: "#222" } : undefined} onClick={() => put(k, on ? "" : "1")}>{on ? "✓" : d.getDate()}</button>; })}</div></div>)}</section>;
  } else if (name === "routines") {
    body = <>{["Daily", "Skincare", "Haircare", "Fitness", "Diet"].map(r => { const off = v("off|" + r) === "1"; return <section className="card" key={r}>
      <div className="row"><h2>{r}</h2><button role="switch" aria-checked={!off} aria-label={r} className="switch" onClick={() => put("off|" + r, off ? "" : "1")} /></div>
      {!off && items("routine|" + r, [], step => check(`step|${day}|${r}|${step}`, label(step)))}</section>; })}</>;
  } else if (name === "journal") {
    body = <section className="card"><h2>How was your day?</h2><textarea rows={14} aria-label="Journal" value={v("journal|" + day)} onChange={e => put("journal|" + day, e.target.value)} /><p>What went well today? What can wait until tomorrow?</p></section>;
  } else if (name === "sleep") {
    const hours = (d: Date) => {
      const a = v(`bed|${key(d)}`), b = v(`wake|${key(d)}`);
      if (!a || !b) return undefined;
      const m = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
      return Math.round(((m(b) - m(a) + 1440) % 1440) / 6) / 10;
    };
    const days = span === 7 ? Array.from({ length: 7 }, (_, i) => { const d = new Date(date); d.setDate(d.getDate() - 6 + i); return d; }) : inMonth;
    const h = days.map(hours), w = 300 / days.length, x = (i: number) => 20 + i * w + w / 2, y = (n: number) => 130 - Math.min(n, 14) * 8;
    body = <>
      <section className="card">{[["bed", "Bedtime"], ["wake", "Wake time"]].map(([k, l]) => <div className="row" key={k}><span>{l}</span><input type="time" aria-label={l} value={v(`${k}|${day}`)} onChange={e => put(`${k}|${day}`, e.target.value)} /></div>)}
        <div className="row"><span>Hours slept</span><b>{hours(date) ?? "–"}</b></div>
        <div className="row"><span>Quality</span><button className="pill" aria-label="Sleep quality, tap to change" style={v("quality|" + day) ? { background: ({ Good: "#cdeccb", Okay: "#fdeeb0", Poor: "#f8c9cd" } as Record<string, string>)[v("quality|" + day)], color: "#222" } : undefined} onClick={() => { const all = ["", "Good", "Okay", "Poor"]; put("quality|" + day, all[(all.indexOf(v("quality|" + day)) + 1) % all.length]); }}>{v("quality|" + day) || "Tap to mark"}</button></div></section>
      <section className="card full"><button onClick={() => setSpan(span === 7 ? 31 : 7)}>{span === 7 ? "Show month" : "Show week"}</button> <button onClick={() => setLine(!line)}>{line ? "Bar chart" : "Line graph"}</button>
        <svg viewBox="0 0 330 150" width="100%" fill="currentColor" fontSize="9" role="img" aria-label="Hours slept">
          {[4, 8, 12].map(n => <g key={n}><text x="0" y={y(n) + 3}>{n}h</text><line x1="18" x2="325" y1={y(n)} y2={y(n)} stroke="var(--soft)" /></g>)}
          {line && <polyline fill="none" stroke="var(--accent)" strokeWidth="2" points={h.flatMap((n, i) => n === undefined ? [] : [`${x(i)},${y(n)}`]).join(" ")} />}
          {h.map((n, i) => <g key={i}>{n !== undefined && (line ? <circle cx={x(i)} cy={y(n)} r="2.5" fill="var(--accent)" /> : <rect x={x(i) - w * .35} y={y(n)} width={w * .7} height={130 - y(n)} fill="var(--accent)" />)}
            {(span === 7 || i % 7 === 0) && <text x={x(i)} y="145" textAnchor="middle">{days[i].getDate()}</text>}</g>)}
        </svg></section>
    </>;
  } else if (name === "week") {
    const change = (k: string, todos: Task[]) => setDays({ ...days, [k]: { top: days[k]?.top ?? [0, 1, 2].map(i => ({ id: k + i, text: "", done: false })), todos } });
    const open = week.flatMap(d => [...(days[key(d)]?.top ?? []), ...(days[key(d)]?.todos ?? [])].filter(t => t.text && !t.done).map(t => ({ t, k: key(d) })));
    const act = (t: Task, k: string, how: "move" | "later" | "drop") => {
      const next = { ...days, [k]: { top: days[k].top.map(x => x.id === t.id ? { id: x.id + "n", text: "", done: false } : x), todos: days[k].todos.filter(x => x.id !== t.id) } };
      const now = key(new Date());
      if (how === "move") next[now] = { top: next[now]?.top ?? [0, 1, 2].map(i => ({ id: now + i, text: "", done: false })), todos: [...(next[now]?.todos ?? []), t] };
      setDays(next, how === "later" ? { ...s, lists: { ...s.lists, later: [...list("later", []), t.text] } } : undefined);
    };
    body = <>{week.map(d => { const k = key(d), todos = days[k]?.todos ?? []; return <section className="card" key={k}><h2>{d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric" })}</h2>
        {todos.map(t => <label key={t.id}><input type="checkbox" checked={t.done} onChange={() => change(k, todos.map(x => x.id === t.id ? { ...x, done: !x.done } : x))} /> {t.text}</label>)}
        <input placeholder="Add and press Enter" aria-label="Add task" onKeyDown={e => { const text = e.currentTarget.value.trim(); if (e.key === "Enter" && text) { change(k, [...todos, { id: String(Date.now()), text, done: false }]); e.currentTarget.value = ""; } }} /></section>; })}
      <details className="card"><summary>Reset my week ({open.length} unfinished)</summary>{open.map(({ t, k }) => <div key={k + t.id}><p>{t.text}</p><button onClick={() => act(t, k, "move")}>Move to today</button> <button onClick={() => act(t, k, "later")}>Later</button> <button onClick={() => act(t, k, "drop")}>Drop</button></div>)}</details>
      <section className="card"><h2>Saved for later</h2>{items("later", [], x => <span className="grow">{x}</span>)}</section></>;
  } else if (name === "weekreview") {
    body = <>{list("col|wr", wrStart).map(q => area(`wr|${wk}|${q}`, label(q)))}</>;
  } else if (name === "month") {
    body = <><section className="card cal"><h2>{month}</h2><div className="days">{inMonth.map(d => <button key={d.getDate()} aria-pressed={d.getDate() === date.getDate()} style={v("date|" + key(d)) ? { background: hues[4], color: "#222" } : undefined} onClick={() => setDate(d)}>{d.getDate()}</button>)}</div>
        <p>Important on {date.getDate()}:</p>{field("date|" + day, "text", "Important date")}
        {inMonth.filter(d => v("date|" + key(d))).map(d => <p key={d.getDate()}>{d.getDate()}: {v("date|" + key(d))}</p>)}</section>
      <section className="card goals"><h2>Monthly goals</h2>{!list("goals|" + mk, []).length && <p>What would make this month feel good? Type a goal and press Enter.</p>}{items("goals|" + mk, [], g => { const id = `steps|${mk}|${g}`, st = list(id, []), done = st.filter(x => v(`${id}|${x}`)).length; return <div className="grow"><b>{g}</b> {st.length ? Math.round(done / st.length * 100) : 0}%<progress value={done} max={st.length || 1} />{items(id, [], x => check(`${id}|${x}`, x))}</div>; })}</section></>;
  } else if (name === "monthreview") {
    body = <>{list("col|mr", mrStart).map(q => area(`mr|${mk}|${q}`, label(q)))}
      <section className="card"><h2>Goals</h2>{list("goals|" + mk, []).map(g => <div className="row" key={g}><span>{g}</span><select aria-label={g} value={v(`out|${mk}|${g}`)} onChange={e => put(`out|${mk}|${g}`, e.target.value)}><option value="">Choose</option><option>Reached</option><option>Carry forward</option><option>Drop</option></select></div>)}</section></>;
  } else if (name === "period") {
    const flow = ["", "Light", "Medium", "Heavy"], shade = ["", "#f8c9cd", "#ee9aa4", "#dd7280"];
    body = <><section className="card"><table className="grid"><thead><tr><th />{[..."JFMAMJJASOND"].map((m, i) => <th key={i}>{m}</th>)}</tr></thead><tbody>{Array.from({ length: 31 }, (_, r) => <tr key={r}><th>{r + 1}</th>{Array.from({ length: 12 }, (_, m) => { const d = new Date(date.getFullYear(), m, r + 1); if (d.getMonth() !== m) return <td key={m} />; const k = "flow|" + key(d), n = Math.max(0, flow.indexOf(v(k))); return <td key={m} style={{ background: shade[n] || "var(--soft)", color: "#222" }} onClick={() => put(k, flow[(n + 1) % 4])}>{v(k)[0]}</td>; })}</tr>)}</tbody></table><small>Tap to change: L light, M medium, H heavy</small></section>
      <section className="card"><h2>Symptoms on {date.getDate()}/{date.getMonth() + 1}</h2>{list("col|sym", symStart).map(x => <div key={x}>{check(`sym|${day}|${x}`, label(x))}</div>)}{area("symnote|" + day, "Other")}</section></>;
  } else if (name === "finance") {
    const k = "fin|" + mk, rows = lines(k).map(r => r.split("\t")), sum = (t: string) => rows.filter(r => r[0] === t).reduce((a, r) => a + Number(r[1]), 0);
    body = <><section className="card"><h2>{month}</h2>{["Income", "Expense", "Saved"].map(t => <div className="row" key={t}><span>{t}</span><b>৳ {sum(t)}</b></div>)}<div className="row"><span>Left</span><b>৳ {sum("Income") - sum("Expense") - sum("Saved")}</b></div></section>
      <div className="card"><select aria-label="Type"><option>Expense</option><option>Income</option><option>Saved</option></select> <input type="number" min="0" step="any" placeholder="Amount" aria-label="Amount" /><input placeholder="What for?" aria-label="What for" /> <button onClick={e => { const box = e.currentTarget.parentElement!, type = box.querySelector("select")!.value, [amount, label] = Array.from(box.querySelectorAll("input")); if (Number(amount.value) > 0) { put(k, [...lines(k), [type, Number(amount.value), label.value.replace(/\s/g, " ")].join("\t")].join("\n")); amount.value = label.value = ""; } }}>Add</button></div>
      <section className="card">{rows.map((r, i) => <div className="row" key={i}><span>{r[0]}: {r[2]}</span><span>৳ {r[1]} <button aria-label="Remove" onClick={() => put(k, lines(k).filter((_, n) => n !== i).join("\n"))}>×</button></span></div>)}</section></>;
  } else if (name === "academics") {
    const total = week.reduce((a, d) => a + Number(v("study|" + key(d))), 0);
    body = <>{["Subjects", "Assignments", "Exams", "Projects", "Research", "Skill learning", "Study hours"].map(b => { const off = v("off|ac|" + b) === "1"; return <section className="card" key={b}><div className="row"><h2>{b}</h2><button role="switch" aria-checked={!off} aria-label={b} className="switch" onClick={() => put("off|ac|" + b, off ? "" : "1")} /></div>
      {!off && (b === "Study hours" ? <><label>Hours on this day {field("study|" + day, "number", "Study hours")}</label><div className="bars">{week.map(d => <div key={key(d)}>{v("study|" + key(d))}<i style={{ height: Math.min(Number(v("study|" + key(d))), 12) * 8 }} />{d.getDate()}</div>)}</div><p>Total: {total} h</p></>
        : items("ac|" + b, [], x => <div className="grow">{b === "Assignments" ? check(`acdone|${x}`, label(x)) : label(x)}{(b === "Assignments" || b === "Exams") && field(`due|${b}|${x}`, "date", "Date for " + x)}</div>))}</section>; })}</>;
  } else if (name === "hobbies") {
    body = <section className="card"><h2>This week</h2>{items("hobbies", [], h => <div className="grow"><b>{label(h)}</b><br />Hours {field(`hh|${wk}|${h}`, "number", "Hours for " + h)}<textarea rows={2} aria-label={"Notes on " + h} placeholder="Progress notes" value={v(`hn|${wk}|${h}`)} onChange={e => put(`hn|${wk}|${h}`, e.target.value)} /></div>)}</section>;
  } else {
    const own = list("moods", []), colour = (m: string) => moods[m] ?? hues[5];
    const read = (d: Date) => v("mood|" + key(d)).split("\n").filter(Boolean);
    const add = (m: string) => put("mood|" + day, [...read(date), `${new Date().toTimeString().slice(0, 5)} ${m}`].join("\n"));
    const dot = (d: Date) => { const c = read(d).map(e => colour(e.slice(6))); return c.length ? { background: `conic-gradient(${c.map((x, i) => `${x} ${i * 100 / c.length}% ${(i + 1) * 100 / c.length}%`).join(",")})`, color: "#222" } : undefined; };
    body = <>
      <section className="card"><h2>How do you feel?</h2><div className="chips">{[...Object.keys(moods), ...own].map(m => <button key={m} className="mood" onClick={() => add(m)}><i style={{ background: moodInk(m) }} />{m}</button>)}</div>
        <input placeholder="Add your own mood, press Enter" aria-label="Add your own mood" onKeyDown={e => { const t = e.currentTarget.value.trim(); if (e.key === "Enter" && t && !own.includes(t) && !moods[t]) { setList("moods", [...own, t]); e.currentTarget.value = ""; } }} /></section>
      <section className="card"><h2>This day</h2>{read(date).map((e, i) => <div className="row" key={i}><span>{e}</span><button aria-label={"Remove " + e} onClick={() => put("mood|" + day, read(date).filter((_, n) => n !== i).join("\n"))}>×</button></div>)}
        <textarea rows={2} aria-label="Note" placeholder="Short note" value={v("moodnote|" + day)} onChange={e => put("moodnote|" + day, e.target.value)} /></section>
      <section className="card full"><h2>{month}</h2><div className="days">{inMonth.map(d => <button key={d.getDate()} className="dot" style={dot(d)} onClick={() => setDate(d)}>{d.getDate()}</button>)}</div></section>
    </>;
  }
  return <>
    <DatePick date={date} set={setDate} />
    {canEdit && <button className="edit headedit" aria-label={editing ? "Done" : "Edit"} onClick={() => { setEditing(!editing); setAsked(""); }}><Icon name={editing ? "done" : "edit"} /></button>}
    {editing ? editor : body}
  </>;
}
