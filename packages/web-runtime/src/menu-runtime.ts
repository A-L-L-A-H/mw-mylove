export interface MenuMetadataItem {
  readonly id: string;
  readonly label: string;
  readonly parentId?: string;
  readonly actionId?: string;
  readonly requiredGroups?: readonly string[];
  readonly hidden?: boolean;
}

export interface MenuTreeNode {
  readonly id: string;
  readonly label: string;
  readonly actionId?: string;
  readonly children: readonly MenuTreeNode[];
}

export function buildAuthorizedMenuTree(
  items: readonly MenuMetadataItem[],
  userGroups: readonly string[],
): readonly MenuTreeNode[] {
  const groupSet = new Set(userGroups);
  const visible = items.filter((item) => {
    if (item.hidden === true) return false;
    if (!item.requiredGroups || item.requiredGroups.length === 0) return true;
    return item.requiredGroups.some((g) => groupSet.has(g));
  });

  const byParent = new Map<string | undefined, MenuMetadataItem[]>();
  for (const item of visible) {
    const list = byParent.get(item.parentId);
    if (list) {
      list.push(item);
    } else {
      byParent.set(item.parentId, [item]);
    }
  }

  function buildLevel(parentId: string | undefined): readonly MenuTreeNode[] {
    const childrenMeta = byParent.get(parentId) ?? [];
    return childrenMeta.map((meta) => ({
      id: meta.id,
      label: meta.label,
      actionId: meta.actionId,
      children: buildLevel(meta.id),
    }));
  }

  return buildLevel(undefined);
}
