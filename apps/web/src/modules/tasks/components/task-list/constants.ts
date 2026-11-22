import type { ListFilter } from "../../lib";

export const FILTERS: { id: ListFilter; label: string }[] = [
  { id: "open", label: "Open" },
  { id: "done", label: "Done" },
  { id: "all", label: "All" },
];
