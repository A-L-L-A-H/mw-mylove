import { describe, expect, it } from "bun:test";
import { assignTeamByRegion, sortPipelineStages } from "../src/crm-pipeline";

describe("crm-pipeline", () => {
  it("sorts pipeline stages deterministically and applies team assignment rule", () => {
    const sorted = sortPipelineStages([
      { id: "won", name: "Won", sequence: 30 },
      { id: "new", name: "New", sequence: 10 },
      { id: "qual", name: "Qualified", sequence: 20 },
    ]);
    expect(sorted.map((s) => s.id)).toEqual(["new", "qual", "won"]);

    const team = assignTeamByRegion(
      [{ region: "apac", teamId: "team-apac" }],
      "apac",
      "team-default",
    );
    expect(team).toBe("team-apac");
    expect(assignTeamByRegion([], "emea", "team-default")).toBe("team-default");
  });
});
