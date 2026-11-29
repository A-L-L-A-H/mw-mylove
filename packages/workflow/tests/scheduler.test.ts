import { describe, expect, it } from "bun:test";
import { JobScheduler } from "../src/scheduler";

describe("JobScheduler", () => {
  it("collects due enabled jobs and advances nextRunAtMs on execution", () => {
    const scheduler = new JobScheduler();
    scheduler.register({
      id: "job-1",
      name: "digest",
      intervalMs: 60_000,
      nextRunAtMs: 1000,
      enabled: true,
    });
    scheduler.register({
      id: "job-2",
      name: "disabled",
      intervalMs: 60_000,
      nextRunAtMs: 500,
      enabled: false,
    });

    const due = scheduler.collectDue(1500);
    expect(due).toHaveLength(1);
    expect(due[0]?.id).toBe("job-1");

    const next = scheduler.markExecuted("job-1", 1500);
    expect(next.nextRunAtMs).toBe(61_500);
    expect(scheduler.collectDue(2000)).toHaveLength(0);
  });
});
