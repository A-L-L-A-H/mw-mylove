import { describe, expect, test } from "bun:test";
import {
  createInMemoryStorage,
  createRecord,
  readRecord,
} from "../src/crud-single.ts";
import {
  resolveMany2one,
  resolveOne2many,
  applyRelationCommand,
} from "../src/relation-fields.ts";
import { defineModel, fields } from "../src/model-dsl.ts";

describe("relation-fields (W039)", () => {
  test("Many2one resolves target recordset", () => {
    const storage = createInMemoryStorage();

    const partnerModel = defineModel({
      name: "res.partner",
      fields: { name: "Char" },
    });

    const courseModel = defineModel({
      name: "academy.course",
      fields: {
        title: "Char",
        instructor_id: fields.many2one("res.partner", { onDelete: "restrict" }),
      },
    });

    // Create partner
    const instructor = createRecord(storage, partnerModel, "res.partner", {
      name: "John Doe",
    });

    // Create course with instructor
    const course = createRecord(storage, courseModel, "academy.course", {
      title: "Math 101",
      instructor_id: instructor.id,
    });

    // Resolve Many2one
    const resolved = resolveMany2one(
      storage,
      "academy.course",
      course.id,
      "instructor_id",
      courseModel,
    );

    expect(resolved).toBe(instructor.id);

    // Verify the target record exists
    const targetRecord = readRecord(storage, "res.partner", resolved!);
    expect(targetRecord?.name).toBe("John Doe");
  });

  test("One2many uses declared inverse field", () => {
    const storage = createInMemoryStorage();

    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const sessionModel = defineModel({
      name: "academy.session",
      fields: {
        name: "Char",
        course_id: fields.many2one("academy.course", { onDelete: "cascade" }),
      },
    });

    // Create course
    const course = createRecord(storage, courseModel, "academy.course", {
      title: "Math 101",
    });

    // Create sessions linked to course
    const session1 = createRecord(storage, sessionModel, "academy.session", {
      name: "Session 1",
      course_id: course.id,
    });
    const session2 = createRecord(storage, sessionModel, "academy.session", {
      name: "Session 2",
      course_id: course.id,
    });

    // Create unrelated session
    createRecord(storage, sessionModel, "academy.session", {
      name: "Session 3",
      course_id: 999,
    });

    // Resolve One2many
    const sessions = resolveOne2many(
      storage,
      "academy.course",
      course.id,
      "session_ids",
      "course_id",
      "academy.session",
    );

    expect(sessions.length).toBe(2);
    expect(sessions).toContain(session1.id);
    expect(sessions).toContain(session2.id);
  });

  test("Many2one LINK changes relation", () => {
    const storage = createInMemoryStorage();

    const partnerModel = defineModel({
      name: "res.partner",
      fields: { name: "Char" },
    });

    const courseModel = defineModel({
      name: "academy.course",
      fields: {
        title: "Char",
        instructor_id: fields.many2one("res.partner"),
      },
    });

    const instructor1 = createRecord(storage, partnerModel, "res.partner", {
      name: "John",
    });
    const instructor2 = createRecord(storage, partnerModel, "res.partner", {
      name: "Jane",
    });

    const course = createRecord(storage, courseModel, "academy.course", {
      title: "Math",
      instructor_id: instructor1.id,
    });

    // Link to new instructor
    const result = applyRelationCommand(storage, "academy.course", course.id, {
      command: "LINK",
      relation: "instructor_id",
      targetIds: [instructor2.id],
    });

    expect(result.changed).toBe(true);

    const updated = readRecord(storage, "academy.course", course.id);
    expect(updated?.instructor_id).toBe(instructor2.id);
  });

  test("Many2one UNLINK removes relation", () => {
    const storage = createInMemoryStorage();

    const partnerModel = defineModel({
      name: "res.partner",
      fields: { name: "Char" },
    });

    const courseModel = defineModel({
      name: "academy.course",
      fields: {
        title: "Char",
        instructor_id: fields.many2one("res.partner"),
      },
    });

    const instructor = createRecord(storage, partnerModel, "res.partner", {
      name: "John",
    });
    const course = createRecord(storage, courseModel, "academy.course", {
      title: "Math",
      instructor_id: instructor.id,
    });

    const result = applyRelationCommand(storage, "academy.course", course.id, {
      command: "UNLINK",
      relation: "instructor_id",
      targetIds: [instructor.id],
    });

    expect(result.changed).toBe(true);

    const updated = readRecord(storage, "academy.course", course.id);
    expect(updated?.instructor_id).toBeNull();
  });
});
