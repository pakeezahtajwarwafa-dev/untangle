import { useState } from "react";

export type LockData = { salt: string; pin: string; q: string; a: string };
const hash = async (salt: string, value: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + value))), b => b.toString(16).padStart(2, "0")).join("");
const tidy = (a: string) => a.trim().toLowerCase();

export function LockScreen({ lock, open, remove }: { lock: LockData; open: () => void; remove: () => void }) {
  const [value, setValue] = useState("");
  const [forgot, setForgot] = useState(false);
  const [wrong, setWrong] = useState(false);
  const check = async (v: string) => {
    if (await hash(lock.salt, forgot ? tidy(v) : v) === (forgot ? lock.a : lock.pin)) { setValue(""); if (forgot) remove(); open(); }
    else { setWrong(true); setValue(""); }
  };
  return <div className="lock">
    <h1>Untangle</h1>
    <p>{forgot ? lock.q : "Enter your PIN"}</p>
    <input type={forgot ? "text" : "password"} inputMode={forgot ? "text" : "numeric"} autoFocus aria-label={forgot ? "Answer" : "PIN"} value={value}
      onChange={e => { setWrong(false); const v = forgot ? e.target.value : e.target.value.replace(/\D/g, "").slice(0, 4); setValue(v); if (!forgot && v.length === 4) check(v); }} />
    {forgot && <button onClick={() => check(value)}>Check answer</button>}
    {wrong && <p role="status">That doesn’t match. Try again.</p>}
    <button onClick={() => { setForgot(!forgot); setValue(""); setWrong(false); }}>{forgot ? "Back to PIN" : "Forgot PIN?"}</button>
  </div>;
}

export function LockSettings({ lock, set }: { lock?: LockData; set: (l?: LockData) => void }) {
  const [pin, setPin] = useState("");
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const save = async () => {
    const salt = crypto.randomUUID();
    set({ salt, pin: await hash(salt, pin), q: q.trim(), a: await hash(salt, tidy(a)) });
    setPin(""); setQ(""); setA("");
  };
  return <section className="card"><h2>🔒 PIN lock</h2>
    <p>{lock ? "The lock is on. Fill these in again to change it." : "Off. Choose a 4-digit PIN and a recovery question."}</p>
    <input type="password" inputMode="numeric" placeholder="4-digit PIN" aria-label="New PIN" value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} />
    <input type="text" placeholder="Recovery question" aria-label="Recovery question" value={q} onChange={e => setQ(e.target.value)} />
    <input type="text" placeholder="Answer" aria-label="Recovery answer" value={a} onChange={e => setA(e.target.value)} />
    <p><button disabled={pin.length !== 4 || !q.trim() || !a.trim()} onClick={save}>Save lock</button> {lock && <button onClick={() => set(undefined)}>Turn off</button>}</p>
    <small>This hides your pages but does not encrypt them.</small>
  </section>;
}
