import { Lab, freshLab } from "./lab";
import type { Store } from "./Templates";
import type { Page } from "./Builder";
import type { Decor } from "./Decor";
import type { LockData } from "./Lock";
export type Task = { id: string; text: string; done: boolean };
export type Day = { top: Task[]; todos: Task[] };
export type Data = { version: 1; palette: string; dark: boolean; quotes: boolean; lastQuote: number; lastBackup: string; days: Record<string, Day>; lab: Lab; t: Store; pages: Page[]; decor: Decor; added: string[]; monthPics?: Record<string, string>; monthLooks?: Record<string, import("./Diary").MonthLook>; monthLook?: Record<string, { text?: string; x?: number; y?: number; w?: number }>; style?: "simple" | "linen" | "blush"; lock?: LockData };
export const fresh = (): Data => ({ version: 1, palette: "Lavender", dark: false, quotes: true, lastQuote: -1, lastBackup: "", days: {}, lab: freshLab(), t: { vals: {}, lists: {} }, pages: [], decor: { library: {}, pages: {} }, added: [] });

const open = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open("untangle", 1);
  r.onupgradeneeded = () => { r.result.createObjectStore("app"); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
export async function load(): Promise<Data> {
  const db = await open();
  return new Promise((ok, no) => {
    const r = db.transaction("app").objectStore("app").get("data");
    r.onsuccess = () => ok({ ...fresh(), ...(r.result as Partial<Data> | undefined) });
    r.onerror = () => no(r.error);
  });
}
export async function save(d: Data): Promise<void> {
  const db = await open();
  return new Promise((ok, no) => {
    const t = db.transaction("app", "readwrite");
    t.objectStore("app").put(d, "data");
    t.oncomplete = () => ok();
    t.onerror = t.onabort = () => no(t.error);
  });
}
const isTask = (t: any) => t && typeof t.id === "string" && typeof t.text === "string" && typeof t.done === "boolean";
export function parseBackup(text: string): Data {
  const d = JSON.parse(text);
  const ok = d?.version === 1 && d.days && typeof d.days === "object" &&
    Object.values<any>(d.days).every(x => Array.isArray(x?.top) && Array.isArray(x?.todos) && [...x.top, ...x.todos].every(isTask)) &&
    (d.lab === undefined || (Array.isArray(d.lab.cols) && Array.isArray(d.lab.statuses) && Array.isArray(d.lab.table?.[0]) && !!d.lab.marks && !!d.lab.nums));
  const t = d?.t;
  const tOk = t === undefined || (Object.values<any>(t.vals).every(x => typeof x === "string") && Object.values<any>(t.lists).every(x => Array.isArray(x) && x.every(y => typeof y === "string")));
  const pOk = d?.pages === undefined || (Array.isArray(d.pages) && d.pages.every((p: any) => typeof p?.name === "string" && Array.isArray(p.blocks) && p.blocks.every((b: any) => Array.isArray(b?.rows?.[0]) && !!b.marks)));
  const dc = d?.decor;
  const dOk = dc === undefined || (Object.values<any>(dc.library).every(x => typeof x === "string" && x.startsWith("data:image/")) && Object.values<any>(dc.pages).every(x => Array.isArray(x)));
  if (!ok || !tOk || !pOk || !dOk || (d.added !== undefined && !Array.isArray(d.added))) throw new Error("Not an Untangle backup");
  return { ...fresh(), ...d };
}
