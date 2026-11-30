export type MassMailingErrorCode =
  | "INVALID_AUDIENCE_FILTER"
  | "INVALID_RECIPIENT"
  | "INVALID_METRICS";

export class MassMailingError extends Error {
  readonly code: MassMailingErrorCode;

  constructor(code: MassMailingErrorCode, message: string) {
    super(message);
    this.name = "MassMailingError";
    this.code = code;
  }
}

export interface Recipient {
  readonly id: string;
  readonly email: string;
  readonly tags: readonly string[];
  readonly active: boolean;
}

export interface AudienceFilter {
  readonly includeTags: readonly string[];
  readonly excludeTags: readonly string[];
}

export interface MailingMetrics {
  readonly sent: number;
  readonly bounced: number;
  readonly opened: number;
  readonly clicked: number;
}

export function filterAudience(
  recipients: readonly Recipient[],
  filter: AudienceFilter,
): readonly Recipient[] {
  if (filter.includeTags.length === 0 && filter.excludeTags.length === 0) {
    throw new MassMailingError(
      "INVALID_AUDIENCE_FILTER",
      "Audience filter must have at least one include or exclude tag",
    );
  }

  return recipients.filter((recipient) => {
    if (!recipient.active) return false;
    if (!recipient.email || !recipient.email.includes("@")) return false;

    const hasIncludeTag = filter.includeTags.some((tag) =>
      recipient.tags.includes(tag),
    );
    const hasExcludeTag = filter.excludeTags.some((tag) =>
      recipient.tags.includes(tag),
    );

    return hasIncludeTag && !hasExcludeTag;
  });
}

export function recordDeliveryMetrics(
  metrics: MailingMetrics,
): MailingMetrics {
  if (!Number.isInteger(metrics.sent) || metrics.sent < 0) {
    throw new MassMailingError(
      "INVALID_METRICS",
      "Sent count must be a non-negative integer",
    );
  }
  if (!Number.isInteger(metrics.bounced) || metrics.bounced < 0) {
    throw new MassMailingError(
      "INVALID_METRICS",
      "Bounced count must be a non-negative integer",
    );
  }
  if (!Number.isInteger(metrics.opened) || metrics.opened < 0) {
    throw new MassMailingError(
      "INVALID_METRICS",
      "Opened count must be a non-negative integer",
    );
  }
  if (!Number.isInteger(metrics.clicked) || metrics.clicked < 0) {
    throw new MassMailingError(
      "INVALID_METRICS",
      "Clicked count must be a non-negative integer",
    );
  }
  if (metrics.bounced > metrics.sent) {
    throw new MassMailingError(
      "INVALID_METRICS",
      "Bounced cannot exceed sent",
    );
  }
  if (metrics.opened > metrics.sent - metrics.bounced) {
    throw new MassMailingError(
      "INVALID_METRICS",
      "Opened cannot exceed delivered",
    );
  }
  if (metrics.clicked > metrics.opened) {
    throw new MassMailingError(
      "INVALID_METRICS",
      "Clicked cannot exceed opened",
    );
  }

  return metrics;
}