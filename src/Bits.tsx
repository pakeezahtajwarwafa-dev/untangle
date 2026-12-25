import { useState } from "react";
import { Icon } from "./icons";

export function DatePick({ date, set }: { date: Date; set: (d: Date) => void }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(date);
  const y = view.getFullYear(), m = view.getMonth();
  return <div className="datebar">
    <button className="datebtn" aria-expanded={open} onClick={() => { setView(date); setOpen(!open); }}>{date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} ▾</button>
    {open && <div className="cal-pop">
      <div className="row"><button aria-label="Previous month" onClick={() => setView(new Date(y, m - 1, 1))}>‹</button><b>{view.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b><button aria-label="Next month" onClick={() => setView(new Date(y, m + 1, 1))}>›</button></div>
      <div className="grid7">{Array.from({ length: new Date(y, m, 1).getDay() }, (_, i) => <span key={"s" + i} />)}{Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => <button key={i} aria-pressed={new Date(y, m, i + 1).toDateString() === date.toDateString()} onClick={() => { set(new Date(y, m, i + 1, 12)); setOpen(false); }}>{i + 1}</button>)}</div>
    </div>}
  </div>;
}

export const Empty = ({ icon, text, action, onClick }: { icon: string; text: string; action: string; onClick: () => void }) =>
  <div className="empty"><Icon name={icon} /><p>{text}</p><button className="edit" onClick={onClick}>{action}</button></div>;
