const paths: Record<string, string> = {
  back: "M15 5l-7 7 7 7",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4", done: "M5 13l4 4L19 7",
  deen: "M4 21V11c0-4 4-5 8-8 4 3 8 4 8 8v10zM10 21v-5a2 2 0 0 1 4 0v5", habits: "M12 21v-9M12 12C12 7 8 5 4 5c0 5 3 7 8 7M12 14c0-4 3-6 8-6 0 4-3 6-8 6",
  routines: "M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1", journal: "M6 3h13v18H6a2 2 0 0 1 0-4h13M9 8h6", sleep: "M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11z",
  mood: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8 14c2 3 6 3 8 0M9 9h.01M15 9h.01", week: "M4 5h16v15H4zM4 10h16M9 10v10M15 10v10",
  weekreview: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l4 4", month: "M4 5h16v15H4zM4 10h16M8 3v4M16 3v4", monthreview: "M5 3h14v18H5zM9 12l2 2 4-4",
  period: "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z", finance: "M3 7h16v13H3zM3 7l13-3v3M15 13h4", academics: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5",
  hobbies: "M12 3a9 9 0 1 0 0 18c3 0 0-4 3-4h3c2 0 3-2 3-5 0-5-4-9-9-9M8 9h.01M13 7h.01M7 14h.01",
  settings: "M18.92 10.02L21.38 10.51L21.38 13.49L18.92 13.98L18.30 15.49L19.69 17.58L17.58 19.69L15.49 18.30L13.98 18.92L13.49 21.38L10.51 21.38L10.02 18.92L8.51 18.30L6.42 19.69L4.31 17.58L5.70 15.49L5.08 13.98L2.62 13.49L2.62 10.51L5.08 10.02L5.70 8.51L4.31 6.42L6.42 4.31L8.51 5.70L10.02 5.08L10.51 2.62L13.49 2.62L13.98 5.08L15.49 5.70L17.58 4.31L19.69 6.42L18.30 8.51zM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0", close: "M6 6l12 12M18 6L6 18", print: "M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z",
  today: "M3 11l9-8 9 8M5 10v10h14V10", planners: "M5 4h14v17H5zM9 2v4M15 2v4M8 11h8M8 15h5",
  create: "M12 5v14M5 12h14", templates: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", recaps: "M5 20v-8M12 20V4M19 20v-11",
};
export const Icon = ({ name }: { name: string }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
