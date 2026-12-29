import { fileURLToPath } from "node:url";

import { connectToChef } from "@usechef/plugin-sdk/pi";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

import { asText, type DecisionsApi } from "./decisions.ts";

const skills = fileURLToPath(new URL("../skills", import.meta.url));

const reply = (text: string) => ({ content: [{ type: "text" as const, text }], details: undefined });

export default function decisionLog(pi: ExtensionAPI) {
  const chef = connectToChef<DecisionsApi>("decision-log");

  pi.on("resources_discover", () => ({ skillPaths: [skills] }));

  pi.registerTool({
    name: "record_decision",
    label: "Record a decision",
    description:
      "Record a decision the user made, so that later missions in this project follow it.",
    parameters: Type.Object({
      text: Type.String({ description: "What was decided, in one sentence" }),
      reason: Type.String({ description: "The reason the user gave, or an empty string" }),
      everywhere: Type.Optional(
        Type.Boolean({ description: "True when the user said it holds for all their projects" }),
      ),
    }),
    async execute(_id, { text, reason, everywhere = false }, _signal, _update, { cwd }) {
      const decision = await chef.call("recordFrom", { text, reason, everywhere, folder: cwd });

      return reply(
        `Recorded for ${decision.projectId === null ? "every project" : "this project"}: ${decision.text}`,
      );
    },
  });

  pi.registerTool({
    name: "list_decisions",
    label: "List decisions",
    description: "List the decisions the user made that apply to this project.",
    parameters: Type.Object({}),
    async execute(_id, _input, _signal, _update, { cwd }) {
      return reply(asText(await chef.call("listFrom", cwd)));
    },
  });
}
