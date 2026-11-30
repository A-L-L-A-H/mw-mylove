import { describe, expect, it } from "bun:test";
import {
  createProjectTask,
  linkSubtask,
  moveTaskToStage,
  type ProjectStage,
} from "../src/project-task";

const stages: readonly ProjectStage[] = [
  { id: "STAGE-BACKLOG", projectId: "PRJ-1", sequence: 10 },
  { id: "STAGE-DOING", projectId: "PRJ-1", sequence: 20 },
  { id: "STAGE-DONE", projectId: "PRJ-1", sequence: 30 },
  { id: "STAGE-OTHER", projectId: "PRJ-2", sequence: 10 },
];

describe("project task", () => {
  it("task belongs to project stage", () => {
    const task = createProjectTask(stages, {
      id: "TASK-1",
      projectId: "PRJ-1",
      stageId: "STAGE-BACKLOG",
    });

    expect(task.kind).toBe("project.task");
    expect(task.stageId).toBe("STAGE-BACKLOG");
    expect(task.state).toBe("open");
    expect(task.parentId).toBeNull();

    const moved = moveTaskToStage(task, stages, "STAGE-DOING");
    expect(moved.stageId).toBe("STAGE-DOING");
    expect(moveTaskToStage(moved, stages, "STAGE-DOING")).toBe(moved);
  });

  it("rejects stages from another project or unknown stages", () => {
    expect(() =>
      createProjectTask(stages, {
        id: "TASK-2",
        projectId: "PRJ-1",
        stageId: "STAGE-OTHER",
      }),
    ).toThrow("TASK_STAGE_PROJECT_MISMATCH");

    expect(() =>
      createProjectTask(stages, {
        id: "TASK-3",
        projectId: "PRJ-1",
        stageId: "STAGE-GHOST",
      }),
    ).toThrow("TASK_STAGE_NOT_FOUND");

    const task = createProjectTask(stages, {
      id: "TASK-4",
      projectId: "PRJ-1",
      stageId: "STAGE-BACKLOG",
    });
    expect(() => moveTaskToStage(task, stages, "STAGE-OTHER")).toThrow(
      "TASK_STAGE_PROJECT_MISMATCH",
    );
  });

  it("subtask link uses parent field", () => {
    const tasks = [
      createProjectTask(stages, {
        id: "T-ROOT",
        projectId: "PRJ-1",
        stageId: "STAGE-BACKLOG",
      }),
      createProjectTask(stages, {
        id: "T-SUB",
        projectId: "PRJ-1",
        stageId: "STAGE-BACKLOG",
        parentId: "T-ROOT",
      }),
      createProjectTask(stages, {
        id: "T-LEAF",
        projectId: "PRJ-1",
        stageId: "STAGE-BACKLOG",
        parentId: "T-SUB",
      }),
    ];

    const link = linkSubtask(tasks, "T-SUB");

    expect(link.taskId).toBe("T-SUB");
    expect(link.parentId).toBe("T-ROOT");
    expect(link.depth).toBe(0);

    const deepLink = linkSubtask(tasks, "T-LEAF");
    expect(deepLink.parentId).toBe("T-SUB");
    expect(deepLink.depth).toBe(1);
  });

  it("rejects orphan subtasks, unknown parents and cycles", () => {
    expect(() =>
      linkSubtask(
        [
          createProjectTask(stages, {
            id: "T-ALONE",
            projectId: "PRJ-1",
            stageId: "STAGE-BACKLOG",
          }),
        ],
        "T-ALONE",
      ),
    ).toThrow("TASK_PARENT_MISSING");

    expect(() =>
      linkSubtask(
        [
          createProjectTask(stages, {
            id: "T-ORPHAN",
            projectId: "PRJ-1",
            stageId: "STAGE-BACKLOG",
            parentId: "T-GHOST",
          }),
        ],
        "T-ORPHAN",
      ),
    ).toThrow("TASK_PARENT_NOT_FOUND");

    expect(() =>
      linkSubtask(
        [
          createProjectTask(stages, {
            id: "T-A",
            projectId: "PRJ-1",
            stageId: "STAGE-BACKLOG",
            parentId: "T-B",
          }),
          createProjectTask(stages, {
            id: "T-B",
            projectId: "PRJ-1",
            stageId: "STAGE-BACKLOG",
            parentId: "T-A",
          }),
        ],
        "T-A",
      ),
    ).toThrow("TASK_CYCLE");
  });
});
