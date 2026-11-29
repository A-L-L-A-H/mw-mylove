import { describe, expect, test } from "bun:test";
import {
  createInMemoryStorage,
  createRecord,
  readRecord,
} from "../src/crud-single.ts";
import {
  executeLink,
  executeUnlink,
  executeDelete,
  executeClear,
} from "../src/relation-commands.ts";
import { defineModel, fields } from "../src/model-dsl.ts";

describe("relation-commands (W040)", () => {
  test("LINK changes relation only", () => {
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
    const result = executeLink(
      storage,
      "academy.course",
      course.id,
      "instructor_id",
      [instructor2.id],
    );

    expect(result.changed).toBe(true);

    const updated = readRecord(storage, "academy.course", course.id);
    expect(updated?.instructor_id).toBe(instructor2.id);

    // Original instructor unchanged
    const originalInstructor = readRecord(
      storage,
      "res.partner",
      instructor1.id,
    );
    expect(originalInstructor?.name).toBe("John");
  });

  test("UNLINK removes relation only", () => {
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

    const result = executeUnlink(
      storage,
      "academy.course",
      course.id,
      "instructor_id",
    );

    expect(result.changed).toBe(true);

    const updated = readRecord(storage, "academy.course", course.id);
    expect(updated?.instructor_id).toBeNull();

    // Instructor unchanged
    const instructorRecord = readRecord(storage, "res.partner", instructor.id);
    expect(instructorRecord?.name).toBe("John");
  });

  test("DELETE removes target row with cascade", () => {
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

    const course = createRecord(storage, courseModel, "academy.course", {
      title: "Math 101",
    });
    const session1 = createRecord(storage, sessionModel, "academy.session", {
      name: "Session 1",
      course_id: course.id,
    });
    const session2 = createRecord(storage, sessionModel, "academy.session", {
      name: "Session 2",
      course_id: course.id,
    });
    const session3 = createRecord(storage, sessionModel, "academy.session", {
      name: "Session 3",
      course_id: 999,
    });

    // Delete course (target) with cascade - should delete sessions pointing to it
    const result = executeDelete(
      storage,
      "academy.course",
      [course.id],
      "cascade",
      "course_id",
      "academy.session",
      course.id,
    );

    expect(result.deleted).toBe(1); // course deleted

    // Sessions with cascade should be deleted
    const remaining1 = readRecord(storage, "academy.session", session1.id);
    expect(remaining1).toBeUndefined();

    const remaining2 = readRecord(storage, "academy.session", session2.id);
    expect(remaining2).toBeUndefined();

    // session3 unrelated, should remain
    const session3Record = readRecord(storage, "academy.session", session3.id);
    expect(session3Record?.name).toBe("Session 3");
  });

  test("DELETE with restrict throws when referenced", () => {
    const storage = createInMemoryStorage();

    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const sessionModel = defineModel({
      name: "academy.session",
      fields: {
        name: "Char",
        course_id: fields.many2one("academy.course", { onDelete: "restrict" }),
      },
    });

    const course = createRecord(storage, courseModel, "academy.course", {
      title: "Math 101",
    });
    const session = createRecord(storage, sessionModel, "academy.session", {
      name: "Session 1",
      course_id: course.id,
    });

    expect(() =>
      executeDelete(
        storage,
        "academy.course",
        [course.id],
        "restrict",
        "course_id",
        "academy.session",
        session.id,
      ),
    ).toThrow("Cannot delete academy.course record");
  });

  test("DELETE with set null clears inverse field", () => {
    const storage = createInMemoryStorage();

    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const sessionModel = defineModel({
      name: "academy.session",
      fields: {
        name: "Char",
        course_id: fields.many2one("academy.course", { onDelete: "set null" }),
      },
    });

    const course = createRecord(storage, courseModel, "academy.course", {
      title: "Math 101",
    });
    const session = createRecord(storage, sessionModel, "academy.session", {
      name: "Session 1",
      course_id: course.id,
    });

    executeDelete(
      storage,
      "academy.course",
      [course.id],
      "set null",
      "course_id",
      "academy.session",
      session.id,
    );

    const sessionRecord = readRecord(storage, "academy.session", session.id);
    expect(sessionRecord?.course_id).toBeNull();
  });

  test("CLEAR removes Many2many relations", () => {
    const storage = createInMemoryStorage();

    // Create relation table records manually - field names are sourceModel + _id and comodel + _id
    const relationRecords = new Map();
    relationRecords.set(1, { course_id: 1, tag_id: 1 });
    relationRecords.set(2, { course_id: 1, tag_id: 2 });
    relationRecords.set(3, { course_id: 2, tag_id: 1 });
    storage.records.set("academy.course.tag.rel", relationRecords);

    const tagModel = defineModel({
      name: "academy.tag",
      fields: { name: "Char" },
    });

    createRecord(storage, tagModel, "academy.tag", { id: 1, name: "Tag 1" });
    createRecord(storage, tagModel, "academy.tag", { id: 2, name: "Tag 2" });

    const result = executeClear(
      storage,
      "academy.course",
      1,
      "tag_ids",
      "academy.course.tag.rel",
      "course",
      "academy.tag",
    );

    expect(result.changed).toBe(true);

    const remainingRelations = storage.records.get("academy.course.tag.rel");
    expect(remainingRelations?.size).toBe(1); // Only course 2 relation remains
  });
});
