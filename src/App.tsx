import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Data, Day, Task, load, save, parseBackup } from "./store";
import { Empty } from "./Bits";
import Recaps from "./Recaps";
import Template, { names } from "./Templates";
import Builder from "./Builder";
import Stickers from "./Decor";
import { MonthPage, filled, months } from "./Diary";
import { LockScreen, LockSettings } from "./Lock";
import { Icon } from "./icons";
import { quotes } from "./quotes";

const palettes: Record<string, string[]> = {
  Lavender: ["#f4f2fb", "#dcd6f7", "#a999e8", "#5540a8", "#1b1830"],
  Rose: ["#fdf0f2", "#f8c9cd", "#ee9aa4", "#9d3548", "#2b141a"],
  Mint: ["#eef8ed", "#cdeccb", "#9fd69c", "#2f6d2f", "#12231a"],
  Sky: ["#edf6fc", "#c7e4f7", "#93c9ec", "#215f8b", "#101f2b"],
  Peach: ["#fff4ea", "#ffd9b5", "#ffbb80", "#8f4a10", "#2a1a0d"],
  Sage: ["#f2f4ec", "#dce3cc", "#b5c39a", "#52643a", "#1b2114"],
};
// [light background, card, ink, border, accent], then the same for dark
const looks: Record<string, string[][]> = {
  linen: [["#f4efe6", "#fbf8f2", "#2f2a24", "#e2d9c9", "#6d5a43"], ["#201c17", "#2a251f", "#f1ebe0", "#453d32", "#cbb592"]],
  blush: [["#f8f3f4", "#fffdfd", "#33282e", "#eddfe3", "#8c4f66"], ["#211a1d", "#2c2327", "#f5edf0", "#48393f", "#d9a3b8"]],
};
const tabs = ["today", "planners", "create", "templates", "recaps"];
const key = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const task = (text = ""): Task => ({ id: Math.random().toString(36).slice(2), text, done: false });
const blank = (): Day => ({ top: [task(), task(), task()], todos: [] });
const route = () => location.hash.slice(1) || "today";
// after a short break the diary reopens where it was, otherwise on Today
const resume = () => { try { const [p, at] = JSON.parse(localStorage.getItem("untangle-last") || "[]"); return Date.now() - at < 300000 ? String(p) : "today"; } catch { return "today"; } };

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
  const [closed, setClosed] = useState(true);
  const [undo, setUndo] = useState<Data | null>(null);
  const [full, setFull] = useState(false);
  const [tidy, setTidy] = useState(false);
  useEffect(() => { setFull(false); setTidy(false); }, [page]);
  const touch = useRef<[number, number] | null>(null);
  useEffect(() => { try { if (!closed) localStorage.setItem("untangle-last", JSON.stringify([page, Date.now()])); } catch {} }, [page, closed]);
  useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 10000); return () => clearTimeout(t); }, [undo]);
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
  const style = data.style ?? "simple";
  const look = looks[style]?.[data.dark ? 1 : 0];
  if (look) Object.assign(theme, { "--bg": look[0], "--card": look[1], "--ink": look[2], "--soft": look[3], "--accent": look[4], "--on": look[1] });
  Object.assign(theme, { "--tint": deep });
  if (look && !data.dark) Object.assign(theme, { "--accent": deep });
  document.documentElement.dataset.style = style;
  document.documentElement.style.colorScheme = data.dark ? "dark" : "light";
  Object.entries(theme).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));

  const title = (i: string) => <><Icon name={i} /><span>{i === "today" ? "Daily to-do" : data.t.vals["title|" + i] || names[i]}</span></>;
  const hour = new Date().getHours(), greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const habits = data.t.lists.habits ?? ["Drink water", "Exercise", "Read"];
  const progress = [
    ["deen", "Prayers", ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].filter(p => ["On time", "Late hour", "Qada"].includes(data.t.vals[`pray|${today}|${p}`])).length, 5],
    ["habits", "Habits", habits.filter(h => data.t.vals[`habit|${today}|${h}`]).length, habits.length],
  ].filter(p => data.added.includes(p[0] as string)) as [string, string, number, number][];
  const day = data.days[today] ?? blank();
  const setDay = (next: Day) => setData({ ...data, days: { ...data.days, [today]: next } });
  const row = (t: Task, list: "top" | "todos") => {
    const change = (p: Partial<Task>) => setDay({ ...day, [list]: day[list].map(x => x.id === t.id ? { ...x, ...p } : x) });
    return (
      <div className="row" key={t.id}>
        <input type="checkbox" aria-label="Done" checked={t.done} onChange={e => change({ done: e.target.checked })} />
        <input className={t.done ? "done" : ""} aria-label="Task" value={t.text} onChange={e => change({ text: e.target.value })} />
        {list === "todos" && tidy && <button aria-label="Delete task" onClick={() => setDay({ ...day, todos: day.todos.filter(x => x.id !== t.id) })}>×</button>}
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

  // "t-" is a planner page showing today, "v-" is a clean template preview
  const id = page.replace(/^[tv]-/, ""), brief = page.startsWith("t-") || (!full && ["deen", "habits", "mood", "sleep"].includes(page)), preview = page.startsWith("v-");
  const mine = data.pages.filter(p => !p.template || data.added.includes(p.id));
  const flow = ["today", "mp", "goals", "planners", ...data.added.filter(a => names[a] && a !== "monthreview").map(a => "t-" + a), ...mine.map(p => "p-" + p.id), "monthreview"];
  const at = flow.indexOf(page);
  const turn = (d: number) => { if (at >= 0 && flow[at + d]) location.hash = flow[at + d]; };
  const blankPage = (template: boolean) => { const n = Math.random().toString(36).slice(2); setData({ ...data, pages: [...data.pages, { id: n, name: template ? "My template" : "My page", template, blocks: [] }] }); location.hash = "p-" + n; };
  const up = (i: string) => { const a = [...data.added], n = a.indexOf(i); if (n > 0) { [a[n - 1], a[n]] = [a[n], a[n - 1]]; setData({ ...data, added: a }); } };

  return (
    <>
      {closed && <div className="cover"><h1>Untangle</h1><p>Restart. Refocus. Restore.</p><button onClick={() => { setClosed(false); location.hash = resume(); }}>Get started</button></div>}
      {undo && <button className="undo" onClick={() => { setData(undo); setUndo(null); }}>Undo delete</button>}
      <button className="ribbon" aria-label="Back to Today" onClick={() => { location.hash = "today"; }} />
      {data.lock && locked && <LockScreen lock={data.lock} open={() => setLocked(false)} remove={() => setData(d => d && { ...d, lock: undefined })} />}
      <main key={page} className={"turn" + (brief ? " brief" : "") + (page === "goals" ? " goalspage" : "") + (page.startsWith("p-") ? " mypage" : "")}
        onClickCapture={e => { const b = (e.target as HTMLElement).closest("button"); if (b && /×|delete|remove|take off|drop|−/i.test((b.textContent || "") + (b.getAttribute("aria-label") || ""))) setUndo(data); }}
        onPointerDown={e => { touch.current = (e.target as HTMLElement).closest("input,textarea,select,button,table,a,svg,.scroll,[data-drag],.layer,.tray") ? null : [e.clientX, e.clientY]; }}
        onPointerUp={e => { const s = touch.current; touch.current = null; if (s && Math.abs(e.clientX - s[0]) > 60 && Math.abs(e.clientY - s[1]) < 50) turn(e.clientX < s[0] ? 1 : -1); }}>
        <header><div>{page === "today" && <small className="eyebrow">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</small>}<h1>{page === "today" ? greeting : page === "prefs" ? "Settings" : page === "mp" ? "" : page === "goals" ? "Monthly goals" : page.startsWith("p-") ? data.pages.find(p => p.id === page.slice(2))?.name || "My page" : (names[id] && (data.t.vals["title|" + id] || names[id])) ?? page[0].toUpperCase() + page.slice(1)}</h1></div>
          <button className="iconbtn" aria-label={page === "prefs" ? "Close settings" : "Settings"} onClick={() => { location.hash = page === "prefs" ? "today" : "prefs"; }}><Icon name={page === "prefs" ? "close" : "settings"} /></button></header>
        {(preview || brief || page.startsWith("p-") || names[page] || page === "goals") && (() => {
          // previews and unadded templates came from Templates, everything else from Contents
          const to = preview || data.pages.some(p => "p-" + p.id === page && p.template && !data.added.includes(p.id)) ? "templates" : "planners";
          return <button className="back" onClick={() => { location.hash = to; }}><Icon name="back" /> {to === "templates" ? "Templates" : "Contents"}</button>;
        })()}
        {page === "today" && data.days[today]?.todos.length ? <button className="headedit edit" aria-label={tidy ? "Done" : "Edit tasks"} onClick={() => setTidy(!tidy)}><Icon name={tidy ? "done" : "edit"} /></button> : null}
        {!(window as any).claude && (page === "today" || page === "recaps" || page.startsWith("p-") || names[page]) && <button className="printbtn iconbtn" aria-label="Print or save as PDF" onClick={() => print()}><Icon name="print" /></button>}
        {["deen", "habits", "mood", "sleep"].includes(page) && <button onClick={() => setFull(!full)}>{full ? "Hide month" : "Show month"}</button>}
        {note && <p role="status" className="card">{note}</p>}
        {page === "today" && <>
          <p className="eyebrow">Restart. Refocus. Restore.</p>
          {data.quotes && <blockquote>{quotes[data.lastQuote]}</blockquote>}
          <section className="card"><h2>Three things that matter</h2>{day.top.map(t => row(t, "top"))}</section>
          <section className="card"><h2>To do</h2>{day.todos.map(t => row(t, "todos"))}
            <button onClick={() => setDay({ ...day, todos: [...day.todos, task()] })}>+ Add task</button></section>
          {progress.length > 0 && <section className="card"><h2>Today’s progress</h2>{progress.map(([id, label, n, of]) => <a key={id} className="meter" href={"#" + id}><span>{label}</span><span>{n} of {of}</span><progress value={n} max={of || 1} /></a>)}</section>}
          {used && stale && <p><a href="#prefs">Time to back up your data</a></p>}
        </>}
        {page === "prefs" && <>
          <section className="card"><h2>Style</h2><div className="chips">{([["linen", "Linen (vintage)"], ["blush", "Blush (pastel)"], ["simple", "Simple"]] as const).map(([id, n]) => <button key={id} aria-pressed={style === id} onClick={() => setData({ ...data, style: id })}>{n}</button>)}</div>
            <small>The palette below colours your cover, tabs and highlights.</small></section>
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
        {page === "mp" && <MonthPage look={data.monthLooks?.[new Date().getMonth()] ?? {}} setLook={l => setData(d => d && { ...d, monthLooks: { ...d.monthLooks, [new Date().getMonth()]: l } })} pic={data.monthPics?.[new Date().getMonth()]} set={pic => setData(d => { if (!d) return d; const p = { ...d.monthPics }, m = new Date().getMonth(); if (pic) p[m] = pic; else delete p[m]; return { ...d, monthPics: p }; })} />}
        {page === "goals" && <Template key="goals" name="month" s={data.t} set={t => setData({ ...data, t })} days={data.days} setDays={() => {}} />}
        {(page === "create" || page.startsWith("p-")) && <Builder key={page} pages={data.pages} open={page.slice(2)} added={data.added} set={pages => setData(d => d && { ...d, pages })} />}
        {page === "planners" && <>
          <h2>Contents</h2>
          {data.added.filter(a => names[a] || a === "today").map(i => <div className="row card" key={i}><a className="grow" href={"#" + i}>{title(i)}</a>{filled(i, data.t.vals, today) && <span>✓ today</span>}<button aria-label="Move up" onClick={() => up(i)}>↑</button></div>)}
          {mine.map(p => <p key={p.id}><a className="card tile" href={"#p-" + p.id}>{p.name}</a></p>)}
          {!data.added.length && !mine.length && <Empty icon="planners" text="Your diary is waiting. Pick your first planner." action="Browse templates" onClick={() => { location.hash = "templates"; }} />}
          <button onClick={() => blankPage(false)}>+ Blank page</button>
        </>}
        {page === "templates" && <>
          {["today", ...Object.keys(names)].map(i => { const on = data.added.includes(i); return <div className="row card" key={i}><a className="grow" href={"#v-" + i}>{title(i)}</a>
            <button aria-pressed={on} onClick={() => setData({ ...data, added: on ? data.added.filter(x => x !== i) : [...data.added, i] })}>{on ? "Added ✓" : "Add"}</button></div>; })}
          <h2>My templates</h2>
          {data.pages.filter(p => p.template).map(p => { const on = data.added.includes(p.id); return <div className="row card" key={p.id}><a className="grow" href={"#p-" + p.id}>{p.name}</a>
            <button aria-pressed={on} onClick={() => setData({ ...data, added: on ? data.added.filter(x => x !== p.id) : [...data.added, p.id] })}>{on ? "Added ✓" : "Add"}</button>
            <button aria-label="Delete template" onClick={() => setData({ ...data, pages: data.pages.filter(x => x.id !== p.id), added: data.added.filter(x => x !== p.id) })}>×</button></div>; })}
          <button onClick={() => blankPage(true)}>+ Make your own</button>
        </>}
        {names[id] && !preview && <Template key={page} name={id} canEdit={data.added.includes(id)} s={data.t} set={t => setData({ ...data, t })} days={data.days} setDays={(days, t) => setData({ ...data, days, t: t ?? data.t })} />}
        {page === "v-today" && <p className="card">Daily to-do is your Today page: three things that matter and a to-do list. Tap Add in Templates to list it in your planners.</p>}
        {names[id] && preview && <><p className="card">Preview only. Tap Add in Templates, then fill it in under Planners.</p><fieldset disabled><Template key={page} name={id} s={{ vals: {}, lists: {} }} set={() => {}} days={{}} setDays={() => {}} /></fieldset></>}
        {page === "recaps" && <Recaps s={data.t} />}
        
        {(page === "today" || page.startsWith("p-") || (names[id] && !preview && id !== "monthreview")) && <Stickers key={"s" + page} page={page} decor={data.decor} set={f => setData(d => d && { ...d, decor: f(d.decor) })} />}
      </main>
      <footer>{new Date().toLocaleDateString("en-GB")}{at >= 0 && <span>page {at + 1} of {flow.length}</span>}</footer>
      {at >= 0 && <div className="turner"><button aria-label="Previous page" disabled={at === 0} onClick={() => turn(-1)}>‹</button><button aria-label="Next page" disabled={at === flow.length - 1} onClick={() => turn(1)}>›</button></div>}
      <nav>{["today", "planners", "templates", "recaps"].map(t => <a key={t} href={"#" + t} aria-current={page === t ? "page" : undefined}>{t[0].toUpperCase() + t.slice(1)}</a>)}</nav>
    </>
  );
}
