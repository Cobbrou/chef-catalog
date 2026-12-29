import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { definePlugin } from "@usechef/plugin-sdk/daemon";

import {
  commitProblem,
  defaultRules,
  pullRequestProblem,
  type Rules,
  type RulesApi,
  rulesFrom,
} from "./rules.ts";

const run = promisify(execFile);

/** The branch a folder is on now, or null when it is on none. */
const branchOf = (folder: string, signal: AbortSignal) =>
  run("git", ["branch", "--show-current"], { cwd: folder, signal, timeout: 10_000 }).then(
    ({ stdout }) => stdout.trim() || null,
  );

export default definePlugin<RulesApi>((chef) => {
  const rules = async () => (await chef.storage.get<Rules>("rules")) ?? defaultRules;

  chef.operation("changes.commit", async (next, input) => {
    const mission = (await chef.missions()).find(({ id }) => id === input.missionId);
    const workspace = mission?.workspaces.find(
      ({ repositoryId }) => repositoryId === input.repositoryId,
    );
    const branch = workspace ? await branchOf(workspace.path, chef.signal) : null;
    const problem = commitProblem(await rules(), { branch, message: input.message });

    if (problem) throw new Error(problem);

    return next(input);
  });

  chef.operation("pull-request.open", async (next, input) => {
    const problem = pullRequestProblem(await rules(), input);

    if (problem) throw new Error(problem);

    return next(input);
  });

  chef.method("rules", rules, { access: "read" });

  // Saving keeps the default access, "admin": a paired device with less can't lift a rule.
  chef.method("save", async (input) => {
    const saved = rulesFrom(input);

    await chef.storage.set("rules", saved);
    chef.emit("changed", saved);

    return saved;
  });
});
