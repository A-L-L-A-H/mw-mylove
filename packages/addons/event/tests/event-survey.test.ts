import { describe, expect, it } from "bun:test";

import {
  EventSurveyError,
  registerAttendee,
  scoreSurvey,
  type EventAttendee,
  type SurveyQuestion,
  type SurveyAnswer,
} from "../src/event-survey";

describe("event-survey", () => {
  it("registers an attendee for an event", () => {
    const attendees: EventAttendee[] = [];
    const attendee = registerAttendee(attendees, {
      eventId: "evt-1",
      userId: "user-1",
      capacity: 10,
    });

    expect(attendee.eventId).toBe("evt-1");
    expect(attendee.userId).toBe("user-1");
    expect(attendees.length).toBe(1);
  });

  it("rejects duplicate registration for same user and event", () => {
    const attendees: EventAttendee[] = [];
    registerAttendee(attendees, {
      eventId: "evt-1",
      userId: "user-1",
      capacity: 10,
    });

    expect(() =>
      registerAttendee(attendees, {
        eventId: "evt-1",
        userId: "user-1",
        capacity: 10,
      }),
    ).toThrow(EventSurveyError);
  });

  it("rejects registration when event is at capacity", () => {
    const attendees: EventAttendee[] = [];
    registerAttendee(attendees, {
      eventId: "evt-1",
      userId: "user-1",
      capacity: 1,
    });

    expect(() =>
      registerAttendee(attendees, {
        eventId: "evt-1",
        userId: "user-2",
        capacity: 1,
      }),
    ).toThrow(EventSurveyError);
  });

  it("scores a survey correctly", () => {
    const questions: readonly SurveyQuestion[] = [
      { id: "q1", weight: 5, correctOptionId: "a" },
      { id: "q2", weight: 3, correctOptionId: "b" },
      { id: "q3", weight: 2, correctOptionId: "c" },
    ];
    const answers: readonly SurveyAnswer[] = [
      { questionId: "q1", optionId: "a" },
      { questionId: "q2", optionId: "b" },
      { questionId: "q3", optionId: "c" },
    ];

    const result = scoreSurvey(questions, answers);

    expect(result.totalWeight).toBe(10);
    expect(result.earnedWeight).toBe(10);
    expect(result.passed).toBe(true);
  });

  it("calculates partial score correctly", () => {
    const questions: readonly SurveyQuestion[] = [
      { id: "q1", weight: 5, correctOptionId: "a" },
      { id: "q2", weight: 5, correctOptionId: "b" },
    ];
    const answers: readonly SurveyAnswer[] = [
      { questionId: "q1", optionId: "a" },
      { questionId: "q2", optionId: "wrong" },
    ];

    const result = scoreSurvey(questions, answers);

    expect(result.totalWeight).toBe(10);
    expect(result.earnedWeight).toBe(5);
    expect(result.passed).toBe(false);
  });

  it("handles empty answers", () => {
    const questions: readonly SurveyQuestion[] = [
      { id: "q1", weight: 5, correctOptionId: "a" },
    ];
    const answers: readonly SurveyAnswer[] = [];

    const result = scoreSurvey(questions, answers);

    expect(result.totalWeight).toBe(5);
    expect(result.earnedWeight).toBe(0);
    expect(result.passed).toBe(false);
  });
});
