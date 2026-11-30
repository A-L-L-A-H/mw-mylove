import type { BuiltinSkinId, SkinDensity } from "./types.js";
import type { ThemeMode } from "./provider.js";
import type { MotionProfile } from "../motion/physics.js";
export type GenreDnaPresetId = "signal-riot-zine" | "shonen-anime" | "arcade-fighter" | "cozy-jrpg" | "saturday-cartoon";
export interface GenreDnaPreset {
    readonly id: GenreDnaPresetId;
    readonly label: string;
    readonly badge: string;
    readonly description: string;
    readonly skin: BuiltinSkinId;
    readonly mode: ThemeMode;
    readonly density: SkinDensity;
    readonly motionProfile: MotionProfile;
    readonly dnaAttribute: GenreDnaPresetId;
}
export declare const GENRE_DNA_PRESETS: readonly GenreDnaPreset[];
export declare function getGenreDnaPresetById(id?: string | null): GenreDnaPreset | undefined;
export declare function applyGenreDnaAttribute(presetId: GenreDnaPresetId | null, root?: HTMLElement | null): void;
