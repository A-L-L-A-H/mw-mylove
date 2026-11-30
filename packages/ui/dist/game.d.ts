import { type ReactNode } from "react";
export type StatGaugeTone = "hp" | "mp" | "xp" | "shield" | "stamina";
export type StatGaugeProps = {
    label: string;
    value: number;
    max?: number;
    tone?: StatGaugeTone;
    segments?: number;
    fx?: boolean | "auto";
    className?: string;
};
export declare function StatGauge({ label, value, max, tone, segments, fx, className, }: StatGaugeProps): import("react").JSX.Element;
export type BossHealthBarProps = {
    characterId: string;
    hp: number;
    maxHp: number;
    phases?: number;
    stagger?: number;
    broken?: boolean;
    fx?: boolean | "auto";
    className?: string;
};
export declare function BossHealthBar({ characterId, hp, maxHp, phases, stagger, broken, fx, className, }: BossHealthBarProps): import("react").JSX.Element;
export type LootRevealCardProps = {
    characterId: string;
    revealed: boolean;
    onRevealChange?: (revealed: boolean) => void;
    fx?: boolean | "auto";
    className?: string;
};
export declare function LootRevealCard({ characterId, revealed, onRevealChange, fx, className, }: LootRevealCardProps): import("react").JSX.Element;
export type SkillTreeNodeState = "locked" | "available" | "unlocked";
export type SkillTreeNode = {
    readonly id: string;
    readonly label: string;
    readonly summary: string;
    readonly cost: number;
    readonly x: number;
    readonly y: number;
    readonly state: SkillTreeNodeState;
    readonly requires?: readonly string[];
};
export type SkillTreeGraphProps = {
    title?: string;
    availablePoints: number;
    nodes: readonly SkillTreeNode[];
    onUnlockNode?: (node: SkillTreeNode) => void;
    className?: string;
};
export declare function SkillTreeGraph({ title, availablePoints, nodes, onUnlockNode, className, }: SkillTreeGraphProps): import("react").JSX.Element;
export declare function DialogueBox({ speaker, children, }: {
    speaker: string;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function InventoryGrid({ items, }: {
    items: readonly {
        id: string;
        label: string;
        count?: number;
    }[];
}): import("react").JSX.Element;
export declare function ActionHotbar({ slots, onTrigger, }: {
    slots: readonly {
        id: string;
        key: string;
        label: string;
    }[];
    onTrigger?: (id: string) => void;
}): import("react").JSX.Element;
export declare function ComboCounter({ count, fx, }: {
    count: number;
    fx?: boolean | "auto";
}): import("react").JSX.Element;
export declare function RadialMenu({ items, onSelect, }: {
    items: readonly {
        id: string;
        label: string;
    }[];
    onSelect?: (id: string) => void;
}): import("react").JSX.Element;
export declare function TurnOrderStrip({ characterIds, activeIndex, }: {
    characterIds: readonly string[];
    activeIndex?: number;
}): import("react").JSX.Element;
export declare function AchievementToast({ title, subtitle, fx, }: {
    title: string;
    subtitle?: string;
    fx?: boolean | "auto";
}): import("react").JSX.Element;
export declare function TacticalRadar({ blips, }: {
    blips?: number;
}): import("react").JSX.Element;
export declare function useGamepadNavigation(onDirection?: (dir: "up" | "down" | "left" | "right") => void): {
    connected: boolean;
};
