import { describe, expect, it } from "bun:test";

import {
  MassMailingError,
  filterAudience,
  recordDeliveryMetrics,
  type AudienceFilter,
  type MailingMetrics,
  type Recipient,
} from "../src/mass-mailing";

const recipients: readonly Recipient[] = [
  { id: "r1", email: "a@example.com", tags: ["vip"], active: true },
  { id: "r2", email: "b@example.com", tags: ["newsletter"], active: true },
  {
    id: "r3",
    email: "c@example.com",
    tags: ["vip", "newsletter"],
    active: true,
  },
  { id: "r4", email: "invalid", tags: ["vip"], active: true },
  { id: "r5", email: "d@example.com", tags: ["vip"], active: false },
];

describe("mass-mailing", () => {
  it("filters recipients by include tag", () => {
    const filter: AudienceFilter = { includeTags: ["vip"], excludeTags: [] };
    const filtered = filterAudience(recipients, filter);

    expect(filtered.map((r) => r.id)).toEqual(["r1", "r3"]);
  });

  it("excludes recipients with exclude tag", () => {
    const filter: AudienceFilter = {
      includeTags: ["vip"],
      excludeTags: ["newsletter"],
    };
    const filtered = filterAudience(recipients, filter);

    expect(filtered.map((r) => r.id)).toEqual(["r1"]);
  });

  it("skips inactive recipients", () => {
    const filter: AudienceFilter = { includeTags: ["vip"], excludeTags: [] };
    const filtered = filterAudience(recipients, filter);

    expect(filtered.find((r) => r.id === "r5")).toBeUndefined();
  });

  it("skips recipients with invalid email", () => {
    const filter: AudienceFilter = { includeTags: ["vip"], excludeTags: [] };
    const filtered = filterAudience(recipients, filter);

    expect(filtered.find((r) => r.id === "r4")).toBeUndefined();
  });

  it("rejects empty audience filter", () => {
    const filter: AudienceFilter = { includeTags: [], excludeTags: [] };

    expect(() => filterAudience(recipients, filter)).toThrow(MassMailingError);
  });

  it("records valid delivery metrics", () => {
    const metrics: MailingMetrics = {
      sent: 100,
      bounced: 5,
      opened: 60,
      clicked: 15,
    };
    const recorded = recordDeliveryMetrics(metrics);

    expect(recorded).toEqual(metrics);
  });

  it("rejects bounced exceeding sent", () => {
    const metrics: MailingMetrics = {
      sent: 50,
      bounced: 60,
      opened: 0,
      clicked: 0,
    };

    expect(() => recordDeliveryMetrics(metrics)).toThrow(MassMailingError);
  });

  it("rejects opened exceeding delivered", () => {
    const metrics: MailingMetrics = {
      sent: 100,
      bounced: 10,
      opened: 95,
      clicked: 0,
    };

    expect(() => recordDeliveryMetrics(metrics)).toThrow(MassMailingError);
  });

  it("rejects clicked exceeding opened", () => {
    const metrics: MailingMetrics = {
      sent: 100,
      bounced: 10,
      opened: 60,
      clicked: 70,
    };

    expect(() => recordDeliveryMetrics(metrics)).toThrow(MassMailingError);
  });

  it("rejects negative counts", () => {
    const metrics: MailingMetrics = {
      sent: -1,
      bounced: 0,
      opened: 0,
      clicked: 0,
    };

    expect(() => recordDeliveryMetrics(metrics)).toThrow(MassMailingError);
  });
});
