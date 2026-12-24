import { PointerEvent, useState } from "react";

export type Placed = { id: string; art: string; x: number; y: number; w: number; r: number }; // x: % of page width, y: px
export type Decor = { library: Record<string, string>; pages: Record<string, Placed[]> };
const id = () => Math.random().toString(36).slice(2);

export const shrink = (file: File) => new Promise<string>((ok, no) => {
  const reader = new FileReader();
  reader.onerror = () => no(reader.error);
  reader.onload = () => {
    const img = new Image();
    img.onerror = no;
    img.onload = () => {
      const k = Math.min(1, 600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL("image/webp", 0.85));
    };
    img.src = reader.result as string;
  };
  reader.readAsDataURL(file);
});

export default function Stickers({ page, decor, set }: { page: string; decor: Decor; set: (change: (d: Decor) => Decor) => void }) {
  const [on, setOn] = useState(false);
  const [sel, setSel] = useState("");
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number; x: number; y: number } | null>(null);
  const [error, setError] = useState("");
  const [asked, setAsked] = useState("");
  const placed = decor.pages[page] ?? [];
  const change = (f: (l: Placed[]) => Placed[]) => set(d => ({ ...d, pages: { ...d.pages, [page]: f(d.pages[page] ?? []) } }));
  const edit = (p: Partial<Placed>) => change(l => l.map(o => o.id === sel ? { ...o, ...p } : o));
  const place = (art: string) => { const n = id(); change(l => [...l, { id: n, art, x: 35, y: Math.round(scrollY) + 160, w: 110, r: 0 }]); setSel(n); };
  const upload = async (files: FileList | null) => {
    setError("");
    for (const f of Array.from(files ?? [])) {
      try { const src = await shrink(f), art = id(); set(d => ({ ...d, library: { ...d.library, [art]: src } })); place(art); }
      catch { setError("One picture couldn’t be opened."); }
    }
  };
  const start = (e: PointerEvent<HTMLImageElement>, p: Placed) => {
    if (!on) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setSel(p.id); setDrag({ id: p.id, dx: e.clientX, dy: e.clientY, x: p.x, y: p.y });
  };
  const at = (e: PointerEvent<HTMLImageElement>) => {
    const width = e.currentTarget.parentElement!.clientWidth;
    return { x: Math.max(0, Math.min(90, drag!.x + (e.clientX - drag!.dx) / width * 100)), y: Math.max(0, drag!.y + e.clientY - drag!.dy) };
  };
  const chosen = placed.find(p => p.id === sel);

  return <>
    <div className="layer">{placed.map(p => <img key={p.id} src={decor.library[p.art]} alt="Sticker" draggable={false}
      style={{ left: p.x + "%", top: p.y, width: p.w, transform: `rotate(${p.r}deg)`, pointerEvents: on ? "auto" : "none", outline: on && sel === p.id ? "2px dashed var(--accent)" : "none" }}
      onPointerDown={e => start(e, p)}
      onPointerMove={e => { if (drag?.id === p.id) { const n = at(e); e.currentTarget.style.left = n.x + "%"; e.currentTarget.style.top = n.y + "px"; } }}
      onPointerUp={e => { if (drag?.id === p.id) { const n = at(e); change(l => l.map(o => o.id === p.id ? { ...o, ...n } : o)); setDrag(null); } }}
      onPointerCancel={() => setDrag(null)} />)}</div>
    {!on ? <button className="fab" onClick={() => setOn(true)}>Stickers</button> : <div className="tray">
      <div className="chips">
        <label className="pick">Upload<input type="file" accept="image/*" multiple onChange={e => { upload(e.target.files); e.target.value = ""; }} /></label>
        {chosen && <>
          <button onClick={() => edit({ w: Math.max(40, chosen.w - 20) })}>Smaller</button>
          <button onClick={() => edit({ w: Math.min(320, chosen.w + 20) })}>Bigger</button>
          <button onClick={() => edit({ r: (chosen.r + 15) % 360 })}>Turn</button>
          <button onClick={() => change(l => l.filter(o => o.id !== sel))}>Take off page</button>
          <button onClick={() => { if (asked !== chosen.art) return setAsked(chosen.art); set(d => { const library = { ...d.library }; delete library[chosen.art]; return { library, pages: Object.fromEntries(Object.entries(d.pages).map(([k, l]) => [k, l.filter(o => o.art !== chosen.art)])) }; }); }}>{asked === chosen.art ? "Delete from all pages?" : "Delete picture"}</button>
        </>}
        <button onClick={() => { setOn(false); setSel(""); }}>Done</button></div>
      {error && <p role="status">{error}</p>}
      <div className="shelf">{Object.entries(decor.library).map(([art, src]) => <button key={art} aria-label="Place this picture" onClick={() => place(art)}><img src={src} alt="" /></button>)}</div>
    </div>}
  </>;
}
