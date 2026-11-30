import { type CSSProperties, type ReactNode } from "react";
export type MotionProfile = "off" | "subtle" | "expressive" | "cartoon";
export declare const MOTION_EASING_NAMES: readonly ["linear", "ease-out", "ease-in-out", "expo-out", "overshoot", "anticipation", "spring", "elastic", "bounce", "steps-8", "steps-12", "steps-24"];
export type MotionEasingName = (typeof MOTION_EASING_NAMES)[number];
export type MotionEasingPreset = {
    readonly id: MotionEasingName;
    readonly label: string;
    readonly category: "standard" | "physics" | "cel";
};
export declare const MOTION_EASING_PRESETS: readonly MotionEasingPreset[];
export type MotionTimelineKeyframe = {
    readonly id: string;
    readonly label: string;
    readonly at: number;
    readonly value: number;
    readonly easing?: MotionEasingName;
};
export declare const DEFAULT_MOTION_TIMELINE_KEYFRAMES: readonly MotionTimelineKeyframe[];
export type ProceduralSfxPreset = "click-soft" | "toggle-pop" | "success-chime" | "hit-impact" | "boing" | "cut-in-slash" | "level-up" | "gacha-sparkle" | "gacha-fanfare";
export type ScreenFXKind = "speedlines-burst" | "flash" | "chromatic-pulse" | "vignette" | "vignette-impact";
export declare function evaluateEasing(rawT: number, name?: MotionEasingName): number;
export declare function sampleEasingCurve(name: MotionEasingName, samples?: number): ReadonlyArray<{
    t: number;
    y: number;
}>;
export declare function applyEasingPresetToKeyframes(keyframes: readonly MotionTimelineKeyframe[], easing: MotionEasingName, scope?: "all" | "segment", segmentIndex?: number): readonly MotionTimelineKeyframe[];
export declare function playProceduralSfx(preset: ProceduralSfxPreset, enabled?: boolean, userGesture?: boolean, pitchScale?: number): void;
type MotionContextValue = {
    profile: MotionProfile;
    sfxEnabled: boolean;
};
export declare function useMotionContext(): MotionContextValue;
export declare function MotionProvider({ profile, sfxEnabled, syncDocumentAttribute, children, }: {
    profile?: MotionProfile;
    sfxEnabled?: boolean;
    syncDocumentAttribute?: boolean;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function MotionStage({ children, className, style, }: {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
export declare function ScrollReveal({ children, className, }: {
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export declare function KineticText({ text, splitBy, staggerMs, className, }: {
    text: string;
    splitBy?: "word" | "char";
    staggerMs?: number;
    className?: string;
}): import("react").JSX.Element;
export declare function AnimatedNumber({ value, locale, className, }: {
    value: number;
    locale?: string;
    className?: string;
}): import("react").JSX.Element;
export type MotionTimelineProps = {
    title?: string;
    subtitle?: string;
    keyframes?: readonly MotionTimelineKeyframe[];
    durationMs?: number;
    defaultProgress?: number;
    defaultLoop?: boolean;
    showPreview?: boolean;
    showPresetLibrary?: boolean;
    onApplyEasingPreset?: (easing: MotionEasingName, scope: "all" | "segment", segmentIndex: number) => void;
    className?: string;
};
export declare function MotionTimeline({ title, subtitle, keyframes, durationMs, defaultProgress, defaultLoop, showPreview, showPresetLibrary, onApplyEasingPreset, className, }: MotionTimelineProps): import("react").JSX.Element;
export declare function ScreenFXOverlay({ effect, active, }: {
    effect: ScreenFXKind;
    active?: boolean;
}): import("react").JSX.Element | null;
export {};
