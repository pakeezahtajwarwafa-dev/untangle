import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Data, Day, Task, load, save, parseBackup } from "./store";
import Recaps from "./Recaps";
import Template, { names } from "./Templates";
import Builder from "./Builder";
import Stickers from "./Decor";
import { LockScreen, LockSettings } from "./Lock";
import { emoji, Icon } from "./icons";
import { quotes } from "./quotes";

const palettes: Record<string, string[]> = {
  Lavender: ["#f4f2fb", "#dcd6f7", "#a999e8", "#5540a8", "#1b1830"],
  Rose: ["#fdf0f2", "#f8c9cd", "#ee9aa4", "#9d3548", "#2b141a"],
  Mint: ["#eef8ed", "#cdeccb", "#9fd69c", "#2f6d2f", "#12231a"],
  Sky: ["#edf6fc", "#c7e4f7", "#93c9ec", "#215f8b", "#101f2b"],
  Peach: ["#fff4ea", "#ffd9b5", "#ffbb80", "#8f4a10", "#2a1a0d"],
  Sage: ["#f2f4ec", "#dce3cc", "#b5c39a", "#52643a", "#1b2114"],
};
const tabs = ["today", "planners", "create", "templates", "recaps"];
const key = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const task = (text = ""): Task => ({ id: Math.random().toString(36).slice(2), text, done: false });
const blank = (): Day => ({ top: [task(), task(), task()], todos: [] });
const route = () => location.hash.slice(1) || "today";

// picks a random quote that differs from the last one
const next = (d: Data): Data => {
  let i = Math.floor(Math.random() * (quotes.length - 1));
  if (d.lastQuote >= 0 && i >= d.lastQuote) i++;
  return { ...d, lastQuote: i };
};

export default function App() {
  const [data, setData] = useState<Data | null>(null);
  const [page, setPage] = useState(route);
  const [note, setNote] = useState("");
  const [today, setToday] = useState(key);
  const [locked, setLocked] = useState(true);
  const hiddenAt = useRef(0);
  const queue = useRef(Promise.resolve());

  useEffect(() => {
    load().then(d => {
      setData(next(d));
      navigator.storage?.persist?.();
    }).catch(() => setNote("Your saved data couldn’t be opened. Close the app and try again."));
    const move = () => setPage(route());
    const wake = () => {
      if (document.visibilityState !== "visible") { hiddenAt.current = Date.now(); return; }
      if (Date.now() - hiddenAt.current > 30000) setLocked(true);
      setToday(key());
      setData(d => d && next(d));
    };
    addEventListener("hashchange", move);
    document.addEventListener("visibilitychange", wake);
    return () => { removeEventListener("hashchange", move); document.removeEventListener("visibilitychange", wake); };
  }, []);
  useEffect(() => {
    if (data) queue.current = queue.current.then(() => save(data)).catch(() => setNote("Couldn’t save. Please export a backup now."));
  }, [data]);

  if (!data) return <main><p>{note || "Opening…"}</p></main>;
  const [pale, soft, mid, deep, night] = palettes[data.palette] ?? palettes.Lavender;
  const theme = data.dark
    ? { "--bg": night, "--card": "#ffffff12", "--ink": "#f4f2fb", "--soft": "#ffffff22", "--accent": mid, "--on": night }
    : { "--bg": pale, "--card": "#fff", "--ink": "#27233f", "--soft": soft, "--accent": deep, "--on": "#fff" };
  Object.entries(theme).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));

  const title = (i: string) => `${emoji[i]}  ${i === "today" ? "Daily to-do" : data.t.vals["title|" + i] || names[i]}`;
  const day = data.days[today] ?? blank();
  const setDay = (next: Day) => setData({ ...data, days: { ...data.days, [today]: next } });
  const row = (t: Task, list: "top" | "todos") => {
    const change = (p: Partial<Task>) => setDay({ ...day, [list]: day[list].map(x => x.id === t.id ? { ...x, ...p } : x) });
    return (
      <div className="row" key={t.id}>
        <input type="checkbox" aria-label="Done" checked={t.done} onChange={e => change({ done: e.target.checked })} />
        <input className={t.done ? "done" : ""} aria-label="Task" value={t.text} onChange={e => change({ text: e.target.value })} />
        {list === "todos" && <button aria-label="Delete task" onClick={() => setDay({ ...day, todos: day.todos.filter(x => x.id !== t.id) })}>×</button>}
      </div>
    );
  };

  const backup = async () => {
    const { lock, ...rest } = data;
    const stamped = { ...rest, lastBackup: new Date().toISOString() };
    const filename = "untangle-backup.json", text = JSON.stringify(stamped);
    try {
      const claude = (window as any).claude;
      if (claude) {
        const downloads = await claude.use("downloads");
        if (!downloads) return setNote("Downloads aren’t available in this view.");
        await downloads.save({ filename, data: text });
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
        a.download = filename; a.click();
      }
      setData({ ...stamped, lock }); setNote("Backup file made. Check your Downloads folder.");
    } catch { setNote("The backup wasn’t saved."); }
  };
  const restore = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target, file = input.files?.[0];
    if (!file) return;
    try { setData({ ...parseBackup(await file.text()), lock: data.lock }); setNote("Backup restored."); }
    catch { setNote("That file isn’t an Untangle backup. Nothing was changed."); }
    input.value = "";
  };
  const stale = !data.lastBackup || Date.now() - Date.parse(data.lastBackup) > 7 * 864e5;
  const used = Object.keys(data.days).length > 0;

  return (
    <>
      {data.lock && locked && <LockScreen lock={data.lock} open={() => setLocked(false)} remove={() => setData(d => d && { ...d, lock: undefined })} />}
      <main>
        <header><h1>{page === "today" ? "Untangle" : page === "prefs" ? "Settings" : page.startsWith("p-") ? data.pages.find(p => p.id === page.slice(2))?.name || "My page" : (names[page] && (data.t.vals["title|" + page] || names[page])) ?? page[0].toUpperCase() + page.slice(1)}</h1>
          <button onClick={() => { location.hash = page === "prefs" ? "today" : "prefs"; }}>{page === "prefs" ? "Close" : "Settings"}</button></header>
        {note && <p role="status" className="card">{note}</p>}
        {page === "today" && <>
          <p>Restart. Refocus. Restore.<br />{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
          {data.quotes && <blockquote>{quotes[data.lastQuote]}</blockquote>}
          <section className="card"><h2>Three things that matter</h2>{day.top.map(t => row(t, "top"))}</section>
          <section className="card"><h2>To do</h2>{day.todos.map(t => row(t, "todos"))}
            <button onClick={() => setDay({ ...day, todos: [...day.todos, task()] })}>+ Add task</button></section>
          {used && stale && <p><a href="#prefs">Time to back up your data</a></p>}
        </>}
        {page === "prefs" && <>
          <section className="card"><h2>Colours</h2>
            {Object.entries(palettes).map(([name, c]) => (
              <button key={name} className="swatch" aria-pressed={data.palette === name} onClick={() => setData({ ...data, palette: name })}>
                <span>{name}</span><span>{c.map(x => <i key={x} style={{ background: x }} />)}</span></button>))}
            <label><input type="checkbox" checked={data.dark} onChange={e => setData({ ...data, dark: e.target.checked })} /> Dark mode</label>
            <label><input type="checkbox" checked={data.quotes} onChange={e => setData({ ...data, quotes: e.target.checked })} /> Quote on opening</label>
          </section>
          <LockSettings lock={data.lock} set={lock => { setLocked(false); setData({ ...data, lock }); }} />
          <section className="card"><h2>Backup</h2>
            <p>{data.lastBackup ? "Last backup: " + new Date(data.lastBackup).toLocaleDateString("en-GB") : "No backup yet."}</p>
            <button onClick={backup}>Export backup</button>
            <label>Restore from a file (replaces what is here)<input type="file" accept=".json,application/json" onChange={restore} /></label>
          </section>
        </>}
        {page === "planners" && <>
          {!data.added.length && !data.pages.some(p => !p.template) && <p className="card">Nothing added yet. <a href="#templates">Choose from Templates</a>.</p>}
          {([["Daily", ["today", "deen", "routines", "journal"]], ["Weekly", ["week", "weekreview"]], ["Monthly", ["month", "monthreview"]], ["Trackers", ["habits", "period", "sleep", "mood", "finance", "academics", "hobbies"]]] as [string, string[]][]).map(([h, ids]) => {
            const mine = ids.filter(i => data.added.includes(i));
            return mine.length > 0 && <section key={h}><h2>{h}</h2>{mine.map(i => <p key={i}><a className="card tile" href={"#" + i}>{title(i)}</a></p>)}</section>;
          })}
          {data.pages.some(p => !p.template || data.added.includes(p.id)) && <section><h2>My pages</h2>{data.pages.filter(p => !p.template || data.added.includes(p.id)).map(p => <p key={p.id}><a className="card tile" href={"#p-" + p.id}>{p.name}</a></p>)}</section>}
        </>}
        {page === "templates" && <>
          {["today", ...Object.keys(names)].map(i => { const on = data.added.includes(i); return <div className="row card" key={i}><a className="grow" href={"#" + i}>{title(i)}</a>
            <button aria-pressed={on} onClick={() => setData({ ...data, added: on ? data.added.filter(x => x !== i) : [...data.added, i] })}>{on ? "Added ✓" : "Add"}</button></div>; })}
          {data.pages.some(p => p.template) && <h2>My templates</h2>}
          {data.pages.filter(p => p.template).map(p => { const on = data.added.includes(p.id); return <div className="row card" key={p.id}><a className="grow" href={"#p-" + p.id}>{p.name}</a>
            <button aria-pressed={on} onClick={() => setData({ ...data, added: on ? data.added.filter(x => x !== p.id) : [...data.added, p.id] })}>{on ? "Added ✓" : "Add"}</button></div>; })}
          <p><a href="#create">Make a new page</a></p>
        </>}
        {names[page] && <Template key={page} name={page} s={data.t} set={t => setData({ ...data, t })} days={data.days} setDays={(days, t) => setData({ ...data, days, t: t ?? data.t })} />}
        {(page === "create" || page.startsWith("p-")) && <Builder key={page} pages={data.pages} open={page.slice(2)} set={pages => setData(d => d && { ...d, pages })} />}
        {page === "recaps" && <Recaps s={data.t} />}
        {!(window as any).claude && (page === "today" || page === "recaps" || page.startsWith("p-") || names[page]) && <button onClick={() => print()}>Print or save as PDF</button>}
        {(page === "today" || page.startsWith("p-") || names[page]) && <Stickers key={"s" + page} page={page} decor={data.decor} set={f => setData(d => d && { ...d, decor: f(d.decor) })} />}
      </main>
      <nav>{tabs.map(t => <a key={t} href={"#" + t} aria-current={page === t ? "page" : undefined}><Icon name={t} />{t[0].toUpperCase() + t.slice(1)}</a>)}</nav>
    </>
  );
}
