import { describe, expect, test } from "bun:test";
import { buildAuthorizedMenuTree } from "../src/menu-runtime.ts";

describe("W5.8 menu runtime", () => {
  test("menu tree loaded from metadata and hidden menu omitted from authorized response", () => {
    const tree = buildAuthorizedMenuTree(
      [
        { id: "sales", label: "Sales" },
        {
          id: "orders",
          label: "Orders",
          parentId: "sales",
          actionId: "action_orders",
        },
        {
          id: "admin_secret",
          label: "Admin Secret",
          parentId: "sales",
          requiredGroups: ["base.group_system"],
        },
        {
          id: "hidden_menu",
          label: "Hidden",
          hidden: true,
        },
      ],
      ["base.group_user"],
    );

    expect(tree.length).toBe(1);
    expect(tree[0]?.id).toBe("sales");
    expect(tree[0]?.children.map((c) => c.id)).toEqual(["orders"]);
  });
});
