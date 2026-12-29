import { randomUUID } from "node:crypto";
import { realpath } from "node:fs/promises";
import path from "node:path";

import { definePlugin } from "@usechef/plugin-sdk/daemon";

import { appliesTo, type Decision, type DecisionsApi, decisionFrom } from "./decisions.ts";

const inside = (folder: string, parent: string) => {
  const relative = path.relative(parent, folder);

  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
};

const real = (folder: string) => realpath(folder).catch(() => folder);

export default definePlugin<DecisionsApi>((chef) => {
  const saved = async () => (await chef.storage.get<ReadonlyArray<Decision>>("decisions")) ?? [];

  // One change at a time, so two agents that record together don't lose a decision.
  let last: Promise<unknown> = Promise.resolve();

  const change = (edit: (decisions: ReadonlyArray<Decision>) => ReadonlyArray<Decision>) => {
    const changed = last.then(async () => {
      const decisions = edit(await saved());

      await chef.storage.set("decisions", decisions);
      chef.emit("changed", decisions.length);
    });

    last = changed.catch(() => undefined);

    return changed;
  };

  const add = async (decision: Omit<Decision, "id" | "at">) => {
    const added = { ...decision, id: randomUUID(), at: new Date().toISOString() };

    await change((decisions) => [...decisions, added]);

    return added;
  };

  /** The mission an agent works in, from the folder it runs in. A chat with an agent has none. */
  const missionAt = async (folder: string) => {
    const here = await real(folder);

    for (const mission of await chef.missions())
      for (const workspace of mission.workspaces)
        if (inside(here, await real(workspace.path))) return mission;

    return undefined;
  };

  chef.method("list", saved, { access: "read" });

  chef.method(
    "add",
    (decision) =>
      add({
        ...decisionFrom(decision),
        projectId: typeof decision.projectId === "string" ? decision.projectId : null,
        missionId: null,
      }),
    { access: "operate" },
  );

  chef.method(
    "remove",
    async (id) => {
      let found = false;

      await change((decisions) =>
        decisions.filter((decision) => {
          const kept = decision.id !== id;

          found ||= !kept;

          return kept;
        }),
      );

      return found;
    },
    { access: "operate" },
  );

  // Only the agents' tools need these two, and they can call a method whatever its access.
  chef.method("recordFrom", async ({ folder, everywhere, ...decision }) => {
    const checked = decisionFrom(decision);
    const mission = await missionAt(folder);

    return add({
      ...checked,
      projectId: everywhere ? null : (mission?.projectId ?? null),
      missionId: mission?.id ?? null,
    });
  });

  chef.method("listFrom", async (folder) =>
    appliesTo(await saved(), (await missionAt(folder))?.projectId ?? null),
  );
});
