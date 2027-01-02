import { definePlugin } from "@usechef/plugin-sdk/app";

import type { DecisionsApi } from "./decisions.ts";
import { decisionsPage } from "./Decisions.tsx";
import { styles } from "./styles.ts";

const LogIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 2h8.5v12H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 2Z" />
    <path d="M6 5.5h3.5M6 8.5h3.5" />
  </svg>
);

export default definePlugin<DecisionsApi>((chef) => {
  chef.styles(styles);
  chef.page({
    id: "decisions",
    title: "Decision log",
    icon: LogIcon,
    sidebar: true,
    component: decisionsPage(chef),
  });

  chef.toolCard({
    tool: "record_decision",
    component: ({ call }) => {
      if (call.status === "running" || call.status === "waiting") return null;

      return (
        <a className="recorded" href={chef.href({ type: "page", id: "decisions" })}>
          <LogIcon className="log-icon" />
          {call.output ?? "The decision wasn’t recorded."}
        </a>
      );
    },
  });
});
