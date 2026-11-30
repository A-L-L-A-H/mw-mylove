import { describe, expect, it } from "bun:test";
import { computeParentPath, findDescendants } from "../src/partner-hierarchy";

const tree = [
  { id: "hq" },
  { id: "branch-a", parentId: "hq" },
  { id: "team-1", parentId: "branch-a" },
  { id: "other" },
];

describe("partner-hierarchy", () => {
  it("computes parent path and returns child_of descendants", () => {
    expect(computeParentPath(tree, "team-1")).toBe("hq/branch-a/team-1");
    expect(findDescendants(tree, "hq")).toEqual(["branch-a", "team-1"]);
  });
});
