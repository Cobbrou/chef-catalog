import assert from "node:assert/strict";
import { test } from "node:test";

import { planLimit } from "../extensions/chef-claude-bridge/src/limits.ts";

test("a plan limit reaches Chef as the headers Anthropic's API sends", () => {
  assert.deepEqual(
    planLimit({
      status: "allowed_warning",
      rateLimitType: "seven_day",
      resetsAt: 1_800_000_000,
      utilization: 0.91,
    }),
    {
      refused: false,
      headers: {
        "anthropic-ratelimit-unified-status": "allowed_warning",
        "anthropic-ratelimit-unified-reset": "1800000000",
        "anthropic-ratelimit-unified-7d-status": "allowed_warning",
        "anthropic-ratelimit-unified-7d-reset": "1800000000",
        "anthropic-ratelimit-unified-7d-utilization": "0.91",
      },
    },
  );
});

test("a refused request says so, unless extra usage pays for it", () => {
  const rejected = { status: "rejected", rateLimitType: "five_hour" };

  assert.equal(planLimit(rejected)?.refused, true);
  assert.deepEqual(planLimit({ ...rejected, isUsingOverage: true }), {
    refused: false,
    headers: {
      "anthropic-ratelimit-unified-status": "allowed",
      "anthropic-ratelimit-unified-5h-status": "rejected",
    },
  });
});

test("an unknown window keeps the overall status, and unreadable limits are skipped", () => {
  assert.deepEqual(planLimit({ status: "allowed", rateLimitType: "nine_year" })?.headers, {
    "anthropic-ratelimit-unified-status": "allowed",
  });
  assert.equal(planLimit({ status: "paused" }), undefined);
  assert.equal(planLimit(undefined), undefined);
});
