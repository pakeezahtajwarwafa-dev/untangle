export const emoji: Record<string, string> = { today: "📝", deen: "🕌", habits: "🌱", routines: "🧴", journal: "📔", sleep: "🌙", mood: "🌈", week: "🗓️", weekreview: "🔍", month: "📅", monthreview: "✨", period: "🌸", finance: "👛", academics: "🎓", hobbies: "🎨" };
const paths: Record<string, string> = {
  today: "M3 11l9-8 9 8M5 10v10h14V10", planners: "M5 4h14v17H5zM9 2v4M15 2v4M8 11h8M8 15h5",
  create: "M12 5v14M5 12h14", templates: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", recaps: "M5 20v-8M12 20V4M19 20v-11",
};
export const Icon = ({ name }: { name: string }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
