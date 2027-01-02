import type { ChefApp } from "@usechef/plugin-sdk/app";
import { Button } from "@usechef/ui/components/button";
import { Input } from "@usechef/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@usechef/ui/components/select";
import { type FormEvent, useEffect, useState } from "react";

import { type Decision, type DecisionsApi, matches, type NewDecision } from "./decisions.ts";

const everywhere = { value: "all", label: "Every project" };

const day = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export const decisionsPage = (chef: ChefApp<DecisionsApi>) =>
  function Decisions() {
    // The log is on this computer, so other servers' projects and missions aren't in it.
    const projects = chef.useProjects().filter(({ serverId }) => serverId === "local");
    const missions = chef.useMissions().filter(({ serverId }) => serverId === "local");
    const [decisions, setDecisions] = useState<ReadonlyArray<Decision>>();
    const [problem, setProblem] = useState<string>();
    const [words, setWords] = useState("");

    const fail = (cause: Error) => setProblem(cause.message);

    useEffect(() => {
      const load = () =>
        void chef.call("list").then((found) => {
          setDecisions(found);
          setProblem(undefined);
        }, fail);

      load();

      return chef.on("changed", load);
    }, []);

    const found = (decisions ?? []).filter(matches(words)).toReversed();

    const row = (decision: Decision) => {
      const project = projects.find(({ id }) => id === decision.projectId);
      const mission = missions.find(({ id }) => id === decision.missionId);

      return (
        <li key={decision.id}>
          <div>
            <strong>{decision.text}</strong>
            {decision.reason && <p>{decision.reason}</p>}
            <small>
              {decision.projectId === null ? "Every project" : (project?.name ?? "Deleted project")}
              {" · "}
              {day.format(new Date(decision.at))}
              {mission && (
                <>
                  {" · "}
                  <a href={chef.href({ type: "mission", missionId: mission.id })}>{mission.name}</a>
                </>
              )}
            </small>
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Delete “${decision.text}”`}
            onClick={() => void chef.call("remove", decision.id).catch(fail)}
          >
            Delete
          </Button>
        </li>
      );
    };

    return (
      <div className="log">
        <header>
          <h1>Decision log</h1>
          <div className="search">
            <Input
              type="search"
              aria-label="Search decisions"
              placeholder="Search decisions"
              value={words}
              onChange={(event) => setWords(event.target.value)}
            />
          </div>
        </header>
        <p className="intro">
          Agents record what you decide here, and read it before they choose again.
        </p>
        <AddDecision
          projects={projects.filter(({ archived }) => !archived)}
          add={(decision) => chef.call("add", decision)}
        />
        {problem && <p role="alert">{problem}</p>}
        {decisions === undefined ? (
          !problem && <p role="status">Loading…</p>
        ) : found.length === 0 ? (
          <p className="empty">
            {words.trim() === ""
              ? "No decisions yet. Add one, or tell an agent what you decided."
              : "No decision has these words."}
          </p>
        ) : (
          <ul>{found.map(row)}</ul>
        )}
      </div>
    );
  };

function AddDecision({
  projects,
  add,
}: {
  projects: ReadonlyArray<{ readonly id: string; readonly name: string }>;
  add: (decision: NewDecision & { readonly projectId: string | null }) => Promise<unknown>;
}) {
  const [text, setText] = useState("");
  const [reason, setReason] = useState("");
  const [project, setProject] = useState("all");
  const [adding, setAdding] = useState(false);
  const [problem, setProblem] = useState<string>();
  const options = [everywhere, ...projects.map(({ id, name }) => ({ value: id, label: name }))];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setAdding(true);
    setProblem(undefined);
    add({ text, reason, projectId: project === "all" ? null : project })
      .then(
        () => {
          setText("");
          setReason("");
        },
        (cause: Error) => setProblem(cause.message),
      )
      .finally(() => setAdding(false));
  };

  return (
    <form aria-label="Add a decision" onSubmit={submit}>
      <div className="decision">
        <Input
          aria-label="Decision"
          placeholder="What did you decide?"
          value={text}
          maxLength={500}
          onChange={(event) => setText(event.target.value)}
        />
      </div>
      <Input
        aria-label="Reason"
        placeholder="Why? (optional)"
        value={reason}
        maxLength={500}
        onChange={(event) => setReason(event.target.value)}
      />
      <Select items={options} value={project} onValueChange={(value) => setProject(value ?? "all")}>
        <SelectTrigger aria-label="Applies to" className="scope">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit" disabled={adding || text.trim() === ""}>
        {adding ? "Adding…" : "Add"}
      </Button>
      {problem && <p role="alert">{problem}</p>}
    </form>
  );
}
