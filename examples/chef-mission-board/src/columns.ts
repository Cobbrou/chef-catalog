import type { Mission } from "@usechef/plugin-sdk/app";

export const columns = [
  { id: "waiting", title: "Needs you", empty: "No mission waits for you." },
  { id: "working", title: "Working", empty: "No agent is working." },
  { id: "review", title: "To review", empty: "Nothing new to read." },
  { id: "done", title: "Done", empty: "Missions you have read go here." },
] as const;

export type ColumnId = (typeof columns)[number]["id"];

export const columnOf = ({ status, unread }: Pick<Mission, "status" | "unread">): ColumnId =>
  status === "idle" ? (unread ? "review" : "done") : status;

export function boardOf(
  missions: ReadonlyArray<Mission>,
  project: string,
): ReadonlyMap<ColumnId, ReadonlyArray<Mission>> {
  const shown = missions
    .filter(({ archived, projectId }) => !archived && (project === "all" || projectId === project))
    .toSorted((left, right) => right.lastActivityAt.localeCompare(left.lastActivityAt));

  return Map.groupBy(shown, columnOf);
}

const units = [
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
] as const;

const format = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });

export function timeAgo(iso: string, now: number): string {
  const seconds = Math.max(0, (now - Date.parse(iso)) / 1000);
  const unit = units.find(([, size]) => seconds >= size);

  return unit ? format.format(-Math.floor(seconds / unit[1]), unit[0]) : "just now";
}
