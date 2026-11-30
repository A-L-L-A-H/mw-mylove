import { type ComponentPropsWithoutRef } from "react";
export type BossHealthBarProps = ComponentPropsWithoutRef<"section"> & {
    characterId?: string;
    name?: string;
    title?: string;
    hp: number;
    maxHp: number;
    phases?: number;
    stagger?: number;
    broken?: boolean;
};
export declare const BossHealthBar: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLElement>, HTMLElement>, "ref"> & {
    characterId?: string;
    name?: string;
    title?: string;
    hp: number;
    maxHp: number;
    phases?: number;
    stagger?: number;
    broken?: boolean;
} & import("react").RefAttributes<HTMLElement>>;
export interface TurnOrderEntry {
    readonly id: string;
    readonly characterId: string;
    readonly team: "ally" | "enemy";
    readonly actionValue: number;
    readonly label?: string;
}
export type TurnOrderStripProps = ComponentPropsWithoutRef<"div"> & {
    entries: readonly TurnOrderEntry[];
    activeId?: string;
    onSelectEntry?: (entry: TurnOrderEntry) => void;
};
export declare const TurnOrderStrip: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    entries: readonly TurnOrderEntry[];
    activeId?: string;
    onSelectEntry?: (entry: TurnOrderEntry) => void;
} & import("react").RefAttributes<HTMLDivElement>>;
export type LootRarity = "common" | "rare" | "epic" | "legendary" | "mythic";
export type LootRevealCardProps = ComponentPropsWithoutRef<"div"> & {
    characterId?: string;
    title?: string;
    subtitle?: string;
    rarity?: LootRarity;
    revealed?: boolean;
    defaultRevealed?: boolean;
    onRevealChange?: (revealed: boolean) => void;
};
export declare const LootRevealCard: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    characterId?: string;
    title?: string;
    subtitle?: string;
    rarity?: LootRarity;
    revealed?: boolean;
    defaultRevealed?: boolean;
    onRevealChange?: (revealed: boolean) => void;
} & import("react").RefAttributes<HTMLDivElement>>;
export type AchievementToastProps = ComponentPropsWithoutRef<"div"> & {
    open: boolean;
    title: string;
    description: string;
    points?: number;
    rarity?: LootRarity;
    onDismiss?: () => void;
};
export declare const AchievementToast: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    open: boolean;
    title: string;
    description: string;
    points?: number;
    rarity?: LootRarity;
    onDismiss?: () => void;
} & import("react").RefAttributes<HTMLDivElement>>;
