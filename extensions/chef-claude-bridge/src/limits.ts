import { z } from "zod";

const Status = z.enum(["allowed", "allowed_warning", "rejected"]);

const RateLimit = z.object({
  status: Status,
  rateLimitType: z.string().optional(),
  resetsAt: z.number().optional(),
  utilization: z.number().optional(),
  isUsingOverage: z.boolean().optional(),
});

const windows: ReadonlyMap<string, string> = new Map([
  ["five_hour", "5h"],
  ["seven_day", "7d"],
  ["seven_day_opus", "7d_opus"],
  ["seven_day_sonnet", "7d_sonnet"],
]);

const prefix = "anthropic-ratelimit-unified";

export interface PlanLimit {
  readonly refused: boolean;
  readonly headers: Readonly<Record<string, string>>;
}

// Claude Code reports a plan's limits as messages. Chef reads them from the headers Anthropic's API sends, so this writes them back in that form.
export function planLimit(info: unknown): PlanLimit | undefined {
  const parsed = RateLimit.safeParse(info);

  if (!parsed.success) return undefined;

  const { status, rateLimitType, resetsAt, utilization, isUsingOverage } = parsed.data;
  const refused = status === "rejected" && isUsingOverage !== true;
  const reset = resetsAt === undefined ? undefined : String(resetsAt);
  const window = windows.get(rateLimitType ?? "");
  const headers: Record<string, string> = {
    [`${prefix}-status`]: refused || status !== "rejected" ? status : "allowed",
  };

  if (reset !== undefined) headers[`${prefix}-reset`] = reset;

  if (window !== undefined) {
    headers[`${prefix}-${window}-status`] = status;

    if (reset !== undefined) headers[`${prefix}-${window}-reset`] = reset;

    if (utilization !== undefined)
      headers[`${prefix}-${window}-utilization`] = String(utilization);
  }

  return { refused, headers };
}
