export interface ScheduledJob {
  readonly id: string;
  readonly name: string;
  readonly intervalMs: number;
  readonly nextRunAtMs: number;
  readonly enabled: boolean;
}

export class JobScheduler {
  private readonly jobs = new Map<string, ScheduledJob>();

  register(job: ScheduledJob): void {
    this.jobs.set(job.id, job);
  }

  collectDue(nowMs: number): readonly ScheduledJob[] {
    return Array.from(this.jobs.values()).filter(
      (job) => job.enabled && job.nextRunAtMs <= nowMs
    );
  }

  markExecuted(id: string, executedAtMs: number): ScheduledJob {
    const job = this.jobs.get(id);
    if (!job) {
      throw new Error(`Scheduled job '${id}' not found`);
    }
    const updated: ScheduledJob = {
      ...job,
      nextRunAtMs: executedAtMs + job.intervalMs,
    };
    this.jobs.set(id, updated);
    return updated;
  }
}
