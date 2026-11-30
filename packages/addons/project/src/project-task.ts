export interface ProjectStage {
  readonly id: string;
  readonly projectId: string;
  readonly sequence: number;
}

export interface ProjectTask {
  readonly kind: "project.task";
  readonly id: string;
  readonly projectId: string;
  readonly stageId: string;
  readonly parentId: string | null;
  readonly state: "open" | "done";
}

export interface TaskTreeLink {
  readonly taskId: string;
  readonly parentId: string;
  readonly depth: number;
}

export function createProjectTask(
  stages: readonly ProjectStage[],
  draft: {
    readonly id: string;
    readonly projectId: string;
    readonly stageId: string;
    readonly parentId?: string | null;
  },
): ProjectTask {
  const stage = stages.find((candidate) => candidate.id === draft.stageId);
  if (stage === undefined) {
    throw new Error(`TASK_STAGE_NOT_FOUND: '${draft.stageId}'`);
  }
  if (stage.projectId !== draft.projectId) {
    throw new Error(
      `TASK_STAGE_PROJECT_MISMATCH: stage '${stage.id}' belongs to ` +
        `'${stage.projectId}', task wants '${draft.projectId}'`,
    );
  }
  return {
    kind: "project.task",
    id: draft.id,
    projectId: draft.projectId,
    stageId: draft.stageId,
    parentId: draft.parentId ?? null,
    state: "open",
  };
}

export function moveTaskToStage(
  task: ProjectTask,
  stages: readonly ProjectStage[],
  targetStageId: string,
): ProjectTask {
  const target = stages.find((candidate) => candidate.id === targetStageId);
  if (target === undefined) {
    throw new Error(`TASK_STAGE_NOT_FOUND: '${targetStageId}'`);
  }
  if (target.projectId !== task.projectId) {
    throw new Error(
      `TASK_STAGE_PROJECT_MISMATCH: stage '${target.id}' belongs to ` +
        `'${target.projectId}', task '${task.id}' is in ` +
        `'${task.projectId}'`,
    );
  }
  if (targetStageId === task.stageId) {
    return task;
  }
  return { ...task, stageId: targetStageId };
}

/** Links a subtask through the parent field; depth counts parent hops. */
export function linkSubtask(
  tasks: readonly ProjectTask[],
  subtaskId: string,
): TaskTreeLink {
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const subtask = byId.get(subtaskId);
  if (subtask === undefined) {
    throw new Error(`TASK_NOT_FOUND: '${subtaskId}'`);
  }
  if (subtask.parentId === null) {
    throw new Error(`TASK_PARENT_MISSING: '${subtaskId}' has no parent`);
  }
  const parentId = subtask.parentId;
  const trail = new Set<string>([subtask.id]);
  let depth = 0;
  let cursor: ProjectTask | undefined = byId.get(parentId);
  if (cursor === undefined) {
    throw new Error(`TASK_PARENT_NOT_FOUND: parent '${parentId}' unknown`);
  }
  while (cursor.parentId !== null) {
    depth += 1;
    if (trail.has(cursor.id)) {
      throw new Error(`TASK_CYCLE: '${cursor.id}' revisits itself`);
    }
    trail.add(cursor.id);
    const next: ProjectTask | undefined = byId.get(cursor.parentId);
    if (next === undefined) {
      throw new Error(
        `TASK_PARENT_NOT_FOUND: parent '${cursor.parentId}' unknown`,
      );
    }
    cursor = next;
  }
  return { taskId: subtask.id, parentId, depth };
}
