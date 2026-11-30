import { type ComponentPropsWithoutRef, type ReactNode } from "react";
export { AchievementBadge, QuestCard, RewardPanel, type AchievementBadgeProps, type QuestCardProps, type QuestStatus, type RewardBadgeEntry, type RewardPanelProps, } from "../components/quest-card.js";
export { AchievementToast, BossHealthBar, LootRevealCard, TurnOrderStrip, type AchievementToastProps, type BossHealthBarProps, type LootRarity, type LootRevealCardProps, type TurnOrderEntry, type TurnOrderStripProps, } from "./boss-hud.js";
export { SkillTreeGraph, TacticalRadar, type RadarBlip, type SkillNodeState, type SkillTreeGraphProps, type SkillTreeNode, type TacticalRadarProps, } from "./tactical.js";
export type StatGaugeTone = "hp" | "mp" | "xp" | "shield" | "stamina";
export type StatGaugeVariant = "straight" | "arcade-skew" | "segmented";
export type StatGaugeProps = ComponentPropsWithoutRef<"div"> & {
    label: string;
    value: number;
    max: number;
    tone?: StatGaugeTone;
    variant?: StatGaugeVariant;
    segments?: number;
    lowThreshold?: number;
    showNumbers?: boolean;
    trailDelayMs?: number;
};
export declare const StatGauge: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    label: string;
    value: number;
    max: number;
    tone?: StatGaugeTone;
    variant?: StatGaugeVariant;
    segments?: number;
    lowThreshold?: number;
    showNumbers?: boolean;
    trailDelayMs?: number;
} & import("react").RefAttributes<HTMLDivElement>>;
export interface DialogueChoice {
    readonly id: string;
    readonly label: string;
    readonly hint?: string;
    readonly disabled?: boolean;
}
export type DialogueBoxProps = ComponentPropsWithoutRef<"section"> & {
    characterId?: string;
    speaker?: string;
    roleTitle?: string;
    text: string;
    portrait?: ReactNode;
    charsPerSec?: number;
    instant?: boolean;
    choices?: readonly DialogueChoice[];
    onChoiceSelect?: (choice: DialogueChoice) => void;
    onAdvance?: () => void;
    onTypingProgress?: (visibleChars: number, isTyping: boolean) => void;
    advanceLabel?: string;
};
export declare const DialogueBox: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLElement>, HTMLElement>, "ref"> & {
    characterId?: string;
    speaker?: string;
    roleTitle?: string;
    text: string;
    portrait?: ReactNode;
    charsPerSec?: number;
    instant?: boolean;
    choices?: readonly DialogueChoice[];
    onChoiceSelect?: (choice: DialogueChoice) => void;
    onAdvance?: () => void;
    onTypingProgress?: (visibleChars: number, isTyping: boolean) => void;
    advanceLabel?: string;
} & import("react").RefAttributes<HTMLElement>>;
export interface CombatTextEvent {
    readonly id: string | number;
    readonly text: string;
    readonly tone?: "damage" | "crit" | "heal" | "status";
    readonly xPercent?: number;
    readonly yPercent?: number;
}
export type FloatingCombatTextProps = ComponentPropsWithoutRef<"div"> & {
    events: readonly CombatTextEvent[];
};
export declare const FloatingCombatText: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    events: readonly CombatTextEvent[];
} & import("react").RefAttributes<HTMLDivElement>>;
export type ItemRarity = "common" | "rare" | "epic" | "legendary";
export interface HotbarSlotItem {
    readonly id: string;
    readonly label: string;
    readonly hotkey?: string;
    readonly icon?: ReactNode;
    readonly count?: number;
    readonly rarity?: ItemRarity;
    readonly cooldownProgress?: number;
    readonly cooldownSeconds?: number;
    readonly active?: boolean;
    readonly disabled?: boolean;
}
export type InventoryGridProps = ComponentPropsWithoutRef<"div"> & {
    items: readonly HotbarSlotItem[];
    columns?: number;
    onActivate?: (item: HotbarSlotItem) => void;
    ariaLabel?: string;
};
export declare const InventoryGrid: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    items: readonly HotbarSlotItem[];
    columns?: number;
    onActivate?: (item: HotbarSlotItem) => void;
    ariaLabel?: string;
} & import("react").RefAttributes<HTMLDivElement>>;
export declare const ActionHotbar: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    items: readonly HotbarSlotItem[];
    columns?: number;
    onActivate?: (item: HotbarSlotItem) => void;
    ariaLabel?: string;
} & import("react").RefAttributes<HTMLDivElement>>;
export type ComboCounterProps = ComponentPropsWithoutRef<"div"> & {
    count: number;
    label?: string;
    decayProgress?: number;
};
export declare function resolveComboTier(count: number): "C" | "B" | "A" | "S" | "SS" | "SSS";
export declare const ComboCounter: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    count: number;
    label?: string;
    decayProgress?: number;
} & import("react").RefAttributes<HTMLDivElement>>;
export interface RadialMenuOption {
    readonly id: string;
    readonly label: string;
    readonly badge?: string;
}
export type RadialMenuProps = Omit<ComponentPropsWithoutRef<"div">, "onSelect"> & {
    options: readonly RadialMenuOption[];
    activeId?: string;
    onSelect?: (option: RadialMenuOption) => void;
    centerLabel?: string;
};
export declare const RadialMenu: import("react").ForwardRefExoticComponent<Omit<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref">, "onSelect"> & {
    options: readonly RadialMenuOption[];
    activeId?: string;
    onSelect?: (option: RadialMenuOption) => void;
    centerLabel?: string;
} & import("react").RefAttributes<HTMLDivElement>>;
export type InputPromptPlatform = "keyboard" | "xbox" | "playstation";
export type InputPromptBadgeProps = ComponentPropsWithoutRef<"kbd"> & {
    input: string;
    platform?: InputPromptPlatform;
    actionLabel?: string;
};
export declare const InputPromptBadge: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLElement>, HTMLElement>, "ref"> & {
    input: string;
    platform?: InputPromptPlatform;
    actionLabel?: string;
} & import("react").RefAttributes<HTMLElement>>;
export interface GamepadNavOptions {
    readonly itemCount: number;
    readonly initialIndex?: number;
    readonly enabled?: boolean;
    readonly onConfirm?: (index: number) => void;
}
export declare function useGamepadNavigation({ itemCount, initialIndex, enabled, onConfirm, }: GamepadNavOptions): {
    activeIndex: number;
    setActiveIndex: import("react").Dispatch<import("react").SetStateAction<number>>;
    move: (delta: number) => void;
    handleKeyDown: (event: {
        key: string;
        preventDefault?: () => void;
    }) => void;
};
export type GameTitleScreenProps = ComponentPropsWithoutRef<"section"> & {
    title: string;
    subtitle?: string;
    menuItems: readonly {
        readonly id: string;
        readonly label: string;
    }[];
    onSelectItem: (id: string) => void;
    footerPrompt?: string;
};
export declare const GameTitleScreen: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLElement>, HTMLElement>, "ref"> & {
    title: string;
    subtitle?: string;
    menuItems: readonly {
        readonly id: string;
        readonly label: string;
    }[];
    onSelectItem: (id: string) => void;
    footerPrompt?: string;
} & import("react").RefAttributes<HTMLElement>>;
export type PauseMenuOverlayProps = ComponentPropsWithoutRef<"div"> & {
    open: boolean;
    title?: string;
    onResume: () => void;
    onRestart?: () => void;
    children?: ReactNode;
};
export declare const PauseMenuOverlay: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    open: boolean;
    title?: string;
    onResume: () => void;
    onRestart?: () => void;
    children?: ReactNode;
} & import("react").RefAttributes<HTMLDivElement>>;
