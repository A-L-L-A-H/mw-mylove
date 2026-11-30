export type EventSurveyErrorCode =
  | "EVENT_FULL"
  | "ATTENDEE_EXISTS"
  | "INVALID_SCORE";

export class EventSurveyError extends Error {
  readonly code: EventSurveyErrorCode;

  constructor(code: EventSurveyErrorCode, message: string) {
    super(message);
    this.name = "EventSurveyError";
    this.code = code;
  }
}

export interface EventAttendee {
  readonly id: string;
  readonly eventId: string;
  readonly userId: string;
  readonly registeredAt: string;
}

export interface SurveyQuestion {
  readonly id: string;
  readonly weight: number;
  readonly correctOptionId: string;
}

export interface SurveyAnswer {
  readonly questionId: string;
  readonly optionId: string;
}

export interface SurveyResult {
  readonly userId: string;
  readonly totalWeight: number;
  readonly earnedWeight: number;
  readonly passed: boolean;
}

export function registerAttendee(
  attendees: EventAttendee[],
  input: { eventId: string; userId: string; capacity: number },
  now: string = new Date().toISOString(),
): EventAttendee {
  const existing = attendees.find(
    (a) => a.eventId === input.eventId && a.userId === input.userId,
  );
  if (existing) {
    throw new EventSurveyError(
      "ATTENDEE_EXISTS",
      `User '${input.userId}' already registered for event '${input.eventId}'`,
    );
  }
  const count = attendees.filter((a) => a.eventId === input.eventId).length;
  if (count >= input.capacity) {
    throw new EventSurveyError("EVENT_FULL", "Event has reached capacity");
  }
  const attendee: EventAttendee = {
    id: `att-${input.eventId}-${input.userId}`,
    eventId: input.eventId,
    userId: input.userId,
    registeredAt: now,
  };
  attendees.push(attendee);
  return attendee;
}

export function scoreSurvey(
  questions: readonly SurveyQuestion[],
  answers: readonly SurveyAnswer[],
): SurveyResult {
  const totalWeight = questions.reduce((sum, q) => sum + q.weight, 0);
  let earnedWeight = 0;

  for (const answer of answers) {
    const question = questions.find((q) => q.id === answer.questionId);
    if (question && question.correctOptionId === answer.optionId) {
      earnedWeight += question.weight;
    }
  }

  if (!Number.isInteger(totalWeight) || totalWeight < 0) {
    throw new EventSurveyError("INVALID_SCORE", "Invalid total weight");
  }

  return {
    userId: "",
    totalWeight,
    earnedWeight,
    passed: earnedWeight >= totalWeight * 0.7,
  };
}