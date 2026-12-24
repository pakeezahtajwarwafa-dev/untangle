import { useState } from "react";
import type { Store } from "./Templates";

export default function Recaps({ s }: { s: Store }) {
  const [date, setDate] = useState(() => new Date());
  const [yearly, setYearly] = useState(false);
  const v = (k: string) => s.vals[k] ?? "";
  const year = date.getFullYear(), month = date.getMonth();
  const day = (d: Date) => {
    const k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, a = v("bed|" + k), b = v("wake|" + k);
    const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
    const entries = Object.entries(s.vals);
    return {
      sleep: a && b ? ((min(b) - min(a) + 1440) % 1440) / 60 : undefined,
      moods: v("mood|" + k).split("\n").filter(Boolean).map(x => x.slice(6)),
      flow: v("flow|" + k),
      prayers: entries.filter(([x, y]) => x.startsWith(`pray|${k}|`) && y === "On time").length,
      prayed: entries.some(([x, y]) => x.startsWith(`pray|${k}|`) && y),
      habits: entries.filter(([x, y]) => x.startsWith(`habit|${k}|`) && y).length,
    };
  };
  const sum = (days: Date[]) => {
    const all = days.map(day), slept = all.flatMap(d => d.sleep === undefined ? [] : [d.sleep]);
    const count: Record<string, number> = {};
    all.forEach(d => d.moods.forEach(m => count[m] = (count[m] ?? 0) + 1));
    const flow = all.filter(d => d.flow).length, habits = all.reduce((n, d) => n + d.habits, 0);
    return [slept.length ? (slept.reduce((a, b) => a + b, 0) / slept.length).toFixed(1) + "h" : "",
      Object.keys(count).sort((a, b) => count[b] - count[a])[0] ?? "",
      flow ? String(flow) : "",
      all.some(d => d.prayed) ? String(all.reduce((n, d) => n + d.prayers, 0)) : "",
      habits ? String(habits) : ""];
  };
  const days = (m: number) => Array.from({ length: new Date(year, m + 1, 0).getDate() }, (_, i) => new Date(year, m, i + 1));
  const rows: [string, string[]][] = yearly
    ? Array.from({ length: 12 }, (_, m) => [new Date(year, m).toLocaleDateString("en-GB", { month: "short" }), sum(days(m))])
    : days(month).map(d => [String(d.getDate()), sum([d])]);
  const move = (n: number) => setDate(new Date(year + (yearly ? n : 0), month + (yearly ? 0 : n), 1));
  const table = (head: string, body: [string, string[]][]) => <table className="grid"><thead><tr><th>{head}</th>{["Sleep", "Mood", "Period days", "On-time prayers", "Habit ticks"].map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{body.map(([l, c]) => <tr key={l}><th>{l}</th>{c.map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table>;
  return <>
    <button onClick={() => setYearly(!yearly)}>{yearly ? "Show month" : "Show year"}</button>
    <div className="row"><button aria-label="Previous" onClick={() => move(-1)}>‹</button><b>{yearly ? year : date.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b><button aria-label="Next" onClick={() => move(1)}>›</button></div>
    <section className="card scroll">{table("Total", [[yearly ? "Year" : "Month", sum(yearly ? Array.from({ length: 12 }, (_, m) => days(m)).flat() : days(month))]])}</section>
    <section className="card scroll">{table(yearly ? "Month" : "Day", rows)}<p>Blank means nothing was recorded. A pattern doesn’t mean one thing caused another.</p></section>
  </>;
}
