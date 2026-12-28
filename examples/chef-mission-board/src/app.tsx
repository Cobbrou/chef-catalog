import { definePlugin } from "@usechef/plugin-sdk/app";

import { boardPage } from "./Board.tsx";
import { styles } from "./styles.ts";

const BoardIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.25"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M3 3v10M8 3v6M13 3v8" />
  </svg>
);

export default definePlugin((chef) => {
  chef.styles(styles);
  chef.page({
    id: "board",
    title: "Mission board",
    icon: BoardIcon,
    sidebar: true,
    component: boardPage(chef),
  });
});
