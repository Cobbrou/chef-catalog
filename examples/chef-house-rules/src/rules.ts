import type { PluginApi } from "@usechef/plugin-sdk/daemon";

export interface Rules {
  readonly protectedBranches: ReadonlyArray<string>;
  readonly conventionalCommits: boolean;
  readonly describePullRequests: boolean;
}

export interface RulesApi extends PluginApi {
  methods: { rules: () => Rules; save: (rules: Rules) => Rules };
  events: { changed: Rules };
}

export const defaultRules: Rules = {
  protectedBranches: ["main", "master"],
  conventionalCommits: true,
  describePullRequests: true,
};

export const branchesIn = (text: string): ReadonlyArray<string> => [
  ...new Set(text.split(/[\s,]+/).filter(Boolean)),
];

/** A method's input isn't checked while Chef runs, so check it here. */
export function rulesFrom(input: Rules): Rules {
  const { protectedBranches, conventionalCommits, describePullRequests } = input ?? {};

  if (
    !Array.isArray(protectedBranches) ||
    !protectedBranches.every((branch) => typeof branch === "string") ||
    typeof conventionalCommits !== "boolean" ||
    typeof describePullRequests !== "boolean"
  )
    throw new Error("These rules can't be read, so they weren't saved.");

  return {
    protectedBranches: branchesIn(protectedBranches.join(" ")),
    conventionalCommits,
    describePullRequests,
  };
}

const conventional =
  /^(?:build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test)(?:\([^()\r\n]+\))?!?: \S/;

const writtenByGit = /^(?:Merge|Revert) /;

/** Why a commit breaks the rules, or null. */
export function commitProblem(
  rules: Rules,
  { branch, message }: { readonly branch: string | null; readonly message: string },
): string | null {
  if (branch !== null && rules.protectedBranches.includes(branch))
    return `Commits go on their own branch, not on ${branch}. Create a branch, then commit there.`;

  if (rules.conventionalCommits && !conventional.test(message) && !writtenByGit.test(message))
    return 'Start the commit message with its type, such as "fix: keep the cart after sign-in".';

  return null;
}

/** Why a pull request breaks the rules, or null. */
export const pullRequestProblem = (
  rules: Rules,
  { body }: { readonly body: string },
): string | null =>
  rules.describePullRequests && body.replace(/<!--[\s\S]*?-->/g, "").trim() === ""
    ? "Write a description: say what changes and why, so others can review it."
    : null;
