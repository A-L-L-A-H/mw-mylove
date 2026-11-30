import { type MotionEasingName } from "./physics.js";
import type { MotionTimelineKeyframe } from "./timeline-math.js";
export type MotionEasingCategory = "standard" | "back" | "physics" | "stepped";
export type MotionEasingApplyScope = "all" | "segment";
export interface MotionEasingPreset {
    readonly id: MotionEasingName;
    readonly label: string;
    readonly category: MotionEasingCategory;
    readonly description: string;
    readonly cssEquivalent: string;
    readonly recommendedDurationMs: number;
}
export declare const MOTION_EASING_CATEGORIES: ReadonlyArray<{
    readonly id: "all" | MotionEasingCategory;
    readonly label: string;
}>;
export declare const MOTION_EASING_PRESETS: readonly MotionEasingPreset[];
export declare function getEasingPresetById(id: MotionEasingName): MotionEasingPreset | undefined;
export declare function filterEasingPresets(category?: "all" | MotionEasingCategory, query?: string): readonly MotionEasingPreset[];
export declare function applyEasingPresetToKeyframes(keyframes: readonly MotionTimelineKeyframe[], easing: MotionEasingName, scope?: MotionEasingApplyScope, segmentIndex?: number): readonly MotionTimelineKeyframe[];
export declare function buildEasingPreviewPathD(easing: MotionEasingName, width?: number, height?: number, padX?: number, padY?: number, samples?: number): string;
