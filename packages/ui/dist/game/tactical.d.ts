import { type ComponentPropsWithoutRef } from "react";
export interface RadarBlip {
    readonly id: string;
    readonly label: string;
    readonly x: number;
    readonly y: number;
    readonly kind: "ally" | "enemy" | "boss" | "objective";
}
export type TacticalRadarProps = ComponentPropsWithoutRef<"section"> & {
    zoneLabel?: string;
    blips: readonly RadarBlip[];
    scanning?: boolean;
};
export declare const TacticalRadar: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLElement>, HTMLElement>, "ref"> & {
    zoneLabel?: string;
    blips: readonly RadarBlip[];
    scanning?: boolean;
} & import("react").RefAttributes<HTMLElement>>;
export type SkillNodeState = "locked" | "available" | "unlocked" | "maxed";
export interface SkillTreeNode {
    readonly id: string;
    readonly label: string;
    readonly cost: number;
    readonly x: number;
    readonly y: number;
    readonly requires?: readonly string[];
    readonly state: SkillNodeState;
    readonly summary?: string;
}
export type SkillTreeGraphProps = ComponentPropsWithoutRef<"section"> & {
    title?: string;
    availablePoints: number;
    nodes: readonly SkillTreeNode[];
    onUnlockNode?: (node: SkillTreeNode) => void;
};
export declare const SkillTreeGraph: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLElement>, HTMLElement>, "ref"> & {
    title?: string;
    availablePoints: number;
    nodes: readonly SkillTreeNode[];
    onUnlockNode?: (node: SkillTreeNode) => void;
} & import("react").RefAttributes<HTMLElement>>;
