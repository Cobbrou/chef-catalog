import assert from "node:assert/strict";
import { test } from "node:test";

import {
  appliesTo,
  asText,
  decisionFrom,
  matches,
} from "../examples/chef-decision-log/src/decisions.ts";
import {
  branchesIn,
  commitProblem,
  defaultRules,
  pullRequestProblem,
  rulesFrom,
} from "../examples/chef-house-rules/src/rules.ts";
import { boardOf, timeAgo } from "../examples/chef-mission-board/src/columns.ts";

test("mission board: each open mission is in one column, the latest first", () => {
  const mission = (id, changes) => ({
    id,
    projectId: "menu",
    status: "idle",
    unread: false,
    archived: false,
    lastActivityAt: `2026-01-0${id}`,
    ...changes,
  });
  const missions = [
    mission("1", { status: "waiting", unread: true }),
    mission("2", { status: "working" }),
    mission("3", { unread: true }),
    mission("4", { projectId: null }),
    mission("5", {}),
    mission("6", { archived: true }),
  ];
  const ids = (board) =>
    Object.fromEntries([...board].map(([column, found]) => [column, found.map(({ id }) => id)]));

  assert.deepEqual(ids(boardOf(missions, "all")), {
    done: ["5", "4"],
    review: ["3"],
    working: ["2"],
    waiting: ["1"],
  });
  assert.deepEqual(ids(boardOf(missions, "menu")).done, ["5"]);
});

test("mission board: times read like Chef's", () => {
  const now = Date.parse("2026-01-03T00:00:00Z");

  assert.equal(timeAgo("2026-01-02T23:59:30Z", now), "just now");
  assert.equal(timeAgo("2026-01-01T00:00:00Z", now), "2 days ago");
});

test("house rules: a commit needs its own branch and a type", () => {
  const problem = (branch, message, rules = defaultRules) =>
    commitProblem(rules, { branch, message });

  assert.match(problem("main", "fix: the soup"), /not on main/);
  assert.match(problem("soup", "Fixed the soup"), /its type/);
  assert.match(problem("soup", "fix:the soup"), /its type/);

  for (const message of ["fix: the soup", "feat(menu)!: new prices", "Merge branch 'main'"])
    assert.equal(problem("soup", message), null);

  assert.equal(problem(null, "fix: the soup"), null);
  assert.equal(
    problem("main", "Anything", { ...defaultRules, protectedBranches: [], conventionalCommits: false }),
    null,
  );
});

test("house rules: an empty template isn't a description", () => {
  assert.match(pullRequestProblem(defaultRules, { body: "<!-- Say why -->\n " }), /description/);
  assert.equal(pullRequestProblem(defaultRules, { body: "Less salt." }), null);
});

test("house rules: only rules that can be read are saved", () => {
  assert.deepEqual(branchesIn(" main,  release main "), ["main", "release"]);
  assert.throws(() => rulesFrom({ ...defaultRules, protectedBranches: "main" }), /weren't saved/);
  assert.throws(() => rulesFrom(null), /weren't saved/);
});

test("decision log: a project gets its own decisions and the ones for every project", () => {
  const decision = (id, projectId, reason = "") => ({ id, projectId, text: `Use ${id}`, reason });
  const decisions = [
    decision("pnpm", "menu", "Workspaces"),
    decision("tabs", null),
    decision("npm", "bar"),
  ];

  assert.equal(asText(appliesTo(decisions, "menu")), "- Use pnpm Why: Workspaces\n- Use tabs");
  assert.equal(appliesTo(decisions, null).length, 3);
  assert.equal(asText([]), "No decisions yet.");
  assert.deepEqual(decisions.filter(matches("work PNPM")), [decisions[0]]);
});

test("decision log: a decision needs a text of a sensible length", () => {
  assert.deepEqual(decisionFrom({ text: " Use pnpm " }), { text: "Use pnpm", reason: "" });
  assert.throws(() => decisionFrom({ text: " " }), /one sentence/);
  assert.throws(() => decisionFrom({ text: "a".repeat(501) }), /under 500/);
});
