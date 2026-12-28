import { type ChefApp, definePlugin } from "@usechef/plugin-sdk/app";
import { Button } from "@usechef/ui/components/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@usechef/ui/components/field";
import { Input } from "@usechef/ui/components/input";
import { Switch } from "@usechef/ui/components/switch";
import { type FormEvent, useEffect, useState } from "react";

import { branchesIn, type Rules, type RulesApi } from "./rules.ts";

const RulesIcon = ({ className }: { className?: string }) => (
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
    <path d="M8 1.75 13 3.5v4c0 3-2 5.5-5 6.75C5 13 3 10.5 3 7.5v-4L8 1.75Z" />
    <path d="m5.75 8 1.5 1.5 3-3" />
  </svg>
);

const rulesPage = (chef: ChefApp<RulesApi>) =>
  function HouseRules() {
    const [rules, setRules] = useState<Rules>();
    const [problem, setProblem] = useState<string>();

    useEffect(() => {
      chef.call("rules").then(setRules, (cause: Error) => setProblem(cause.message));

      return chef.on("changed", setRules);
    }, []);

    return (
      <div className="rules">
        <h1>House rules</h1>
        <p className="intro">
          Chef refuses a commit or a pull request that breaks a rule, from this app and from a
          paired phone.
        </p>
        {rules ? (
          <RulesForm
            key={JSON.stringify(rules)}
            rules={rules}
            save={(changed) => chef.call("save", changed)}
          />
        ) : (
          <p role={problem ? "alert" : "status"}>{problem ?? "Loading…"}</p>
        )}
        <p className="note">
          These rules don’t apply when an agent runs <code>git commit</code> or{" "}
          <code>gh pr create</code> in its own terminal. Protect the branch on GitHub or GitLab for
          that.
        </p>
      </div>
    );
  };

function RulesForm({ rules, save }: { rules: Rules; save: (rules: Rules) => Promise<Rules> }) {
  const [branches, setBranches] = useState(rules.protectedBranches.join(", "));
  const [conventional, setConventional] = useState(rules.conventionalCommits);
  const [describe, setDescribe] = useState(rules.describePullRequests);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string>();

  const changed: Rules = {
    protectedBranches: branchesIn(branches),
    conventionalCommits: conventional,
    describePullRequests: describe,
  };
  const same = JSON.stringify(changed) === JSON.stringify(rules);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setProblem(undefined);
    save(changed)
      .catch((cause: Error) => setProblem(cause.message))
      .finally(() => setSaving(false));
  };

  return (
    <form onSubmit={submit}>
      <FieldGroup className="list">
        <Field>
          <FieldLabel htmlFor="protected-branches">No commits on these branches</FieldLabel>
          <Input
            id="protected-branches"
            value={branches}
            spellCheck={false}
            placeholder="None"
            onChange={(event) => setBranches(event.target.value)}
          />
          <FieldDescription>Put a comma between them. Leave it empty to allow all.</FieldDescription>
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="conventional">Commit messages start with a type</FieldLabel>
            <FieldDescription>
              Such as “feat: add a search field” or “fix(cart): keep the items”.
            </FieldDescription>
          </FieldContent>
          <Switch id="conventional" checked={conventional} onCheckedChange={setConventional} />
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="described">Pull requests have a description</FieldLabel>
            <FieldDescription>Merge requests on GitLab too.</FieldDescription>
          </FieldContent>
          <Switch id="described" checked={describe} onCheckedChange={setDescribe} />
        </Field>
      </FieldGroup>
      <div className="actions">
        <Button type="submit" disabled={saving || same}>
          {saving ? "Saving…" : same ? "Saved" : "Save"}
        </Button>
        {problem && <p role="alert">{problem}</p>}
      </div>
    </form>
  );
}

export default definePlugin<RulesApi>((chef) => {
  chef.page({
    id: "rules",
    title: "House rules",
    icon: RulesIcon,
    sidebar: "more",
    component: rulesPage(chef),
  });

  chef.styles(`
    .rules { display: grid; width: 100%; max-width: 640px; align-content: start; gap: 16px; margin: 0 auto; padding: 32px 24px; font-size: 14px; }
    h1 { font-size: 20px; font-weight: 600; }
    .intro, .note { color: var(--muted-foreground); text-wrap: pretty; }
    .note { font-size: 13px; }
    form { display: grid; gap: 16px; }
    .list { gap: 20px; padding: 20px; border: 1px solid var(--border); border-radius: 12px; background: var(--card); }
    .actions { display: flex; align-items: center; gap: 12px; }
    [role="alert"] { color: var(--destructive); }
  `);
});
