import type { ReactNode } from "react";
import type { SkinDensity, SkinId } from "./themes.js";
import type { MotionProfile } from "./motion.js";
export type GenreDnaPresetId = "shonen-anime" | "tactical-hud" | "zine-riot" | "cozy-story";
export interface GenreDnaPreset {
    readonly id: GenreDnaPresetId;
    readonly label: string;
    readonly description: string;
    readonly skin: SkinId;
    readonly mode: "light" | "dark" | "high-contrast";
    readonly density: SkinDensity;
    readonly motionProfile: MotionProfile;
    readonly dnaAttribute: GenreDnaPresetId;
}
export declare const GENRE_DNA_PRESETS: readonly GenreDnaPreset[];
export declare function applyGenreDnaAttribute(dna: GenreDnaPresetId | null): void;
export type DnaIconTreatment = "wireframe" | "cel-ink" | "duotone" | "sticker";
export type DnaIconTone = "primary" | "magenta" | "cyan" | "violet" | "success" | "warning" | "error" | "neutral";
export declare function DnaIcon({ treatment, tone, size, label, className, children, }: {
    treatment?: DnaIconTreatment;
    tone?: DnaIconTone;
    size?: "sm" | "md" | "lg";
    label?: string;
    className?: string;
    children: ReactNode;
}): import("react").JSX.Element;
