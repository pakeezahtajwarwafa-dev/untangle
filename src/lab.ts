export type Item = { id: string; name: string; color?: string };
export type Lab = {
  cols: Item[]; mode: "tick" | "colour"; statuses: Item[]; marks: Record<string, string>;
  table: string[][]; text: string; nums: Record<string, number>; chart: "bar" | "line";
};
export const freshLab = (): Lab => ({
  cols: [{ id: "a", name: "Item 1" }, { id: "b", name: "Item 2" }],
  mode: "colour",
  statuses: [{ id: "g", name: "Done", color: "#cdeccb" }, { id: "y", name: "Partly", color: "#fdeeb0" }, { id: "r", name: "Missed", color: "#f8c9cd" }],
  marks: {}, table: [["", ""], ["", ""]], text: "", nums: {}, chart: "bar",
});
