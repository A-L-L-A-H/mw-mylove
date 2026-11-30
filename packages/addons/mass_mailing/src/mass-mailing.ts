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

function assertNonNegativeInt(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new MassMailingError(
      "INVALID_METRICS",
      `${label} count must be a non-negative integer`,
    );
  }
}

export function recordDeliveryMetrics(
  metrics: MailingMetrics,
): MailingMetrics {
  assertNonNegativeInt(metrics.sent, "Sent");
  assertNonNegativeInt(metrics.bounced, "Bounced");
  assertNonNegativeInt(metrics.opened, "Opened");
  assertNonNegativeInt(metrics.clicked, "Clicked");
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