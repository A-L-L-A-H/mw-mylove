import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { playProceduralSfx, PROCEDURAL_SFX_PRESETS, type ProceduralSfxPreset } from "../lib/audio-runtime.js";
import { clampUnit, computeCameraShakeOffset, computeLipSyncPhoneme, evaluateEasing, MOTION_EASING_NAMES, MOTION_PROFILE_SCALES, sampleEasingCurve, stepSpring, type CameraShakeOffset, type LipSyncPhoneme, type MotionEasingName, type MotionProfile, type SpringConfig, type SpringState } from "./physics.js";
export { clampUnit, computeCameraShakeOffset, computeLipSyncPhoneme, evaluateEasing, MOTION_EASING_NAMES, MOTION_PROFILE_SCALES, playProceduralSfx, PROCEDURAL_SFX_PRESETS, sampleEasingCurve, stepSpring, type CameraShakeOffset, type LipSyncPhoneme, type MotionEasingName, type MotionProfile, type ProceduralSfxPreset, type SpringConfig, type SpringState, };
export interface MotionContextValue {
    readonly profile: MotionProfile;
    readonly effectiveProfile: MotionProfile;
    readonly reducedMotion: boolean;
    readonly sfxEnabled: boolean;
    readonly setProfile: (profile: MotionProfile) => void;
    readonly setSfxEnabled: (enabled: boolean) => void;
    readonly triggerSfx: (preset: ProceduralSfxPreset, pitchMultiplier?: number) => boolean;
}
export interface MotionProviderProps {
    readonly profile?: MotionProfile;
    readonly defaultProfile?: MotionProfile;
    readonly sfxEnabled?: boolean;
    readonly defaultSfxEnabled?: boolean;
    readonly reducedMotion?: boolean;
    readonly syncDocumentAttribute?: boolean;
    readonly children: ReactNode;
}
export declare function MotionProvider({ profile: controlledProfile, defaultProfile, sfxEnabled: controlledSfxEnabled, defaultSfxEnabled, reducedMotion, syncDocumentAttribute, children, }: MotionProviderProps): import("react").JSX.Element;
export declare function useMotion(): MotionContextValue;
export declare function useSpringValue(target: number, config?: SpringConfig): number;
export type MotionPreset = "pop-in" | "slam-drop" | "ink-wipe" | "squash-bounce" | "slide-snap" | "comic-flip";
export type MotionPresenceProps = ComponentPropsWithoutRef<"div"> & {
    present: boolean;
    preset?: MotionPreset;
    exitMs?: number;
};
export declare const MotionPresence: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    present: boolean;
    preset?: MotionPreset;
    exitMs?: number;
} & import("react").RefAttributes<HTMLDivElement>>;
export type MotionStageProps = ComponentPropsWithoutRef<"div"> & {
    preset?: MotionPreset;
    delayMs?: number;
    replayKey?: string | number;
    shakeIntensity?: number;
    shakeSeed?: number;
    hitstopMs?: number;
};
export declare const MotionStage: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    preset?: MotionPreset;
    delayMs?: number;
    replayKey?: string | number;
    shakeIntensity?: number;
    shakeSeed?: number;
    hitstopMs?: number;
} & import("react").RefAttributes<HTMLDivElement>>;
export type StaggerGroupProps = ComponentPropsWithoutRef<"div"> & {
    preset?: MotionPreset;
    staggerMs?: number;
    initialDelayMs?: number;
};
export declare const StaggerGroup: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    preset?: MotionPreset;
    staggerMs?: number;
    initialDelayMs?: number;
} & import("react").RefAttributes<HTMLDivElement>>;
export type ScrollRevealProps = ComponentPropsWithoutRef<"div"> & {
    preset?: MotionPreset;
    once?: boolean;
    threshold?: number;
};
export declare const ScrollReveal: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    preset?: MotionPreset;
    once?: boolean;
    threshold?: number;
} & import("react").RefAttributes<HTMLDivElement>>;
export type KineticTextVariant = "brush-reveal" | "stamp-drop" | "wave-bounce" | "glitch-snap" | "typewriter";
export type KineticTextProps = Omit<ComponentPropsWithoutRef<"span">, "children"> & {
    text: string;
    variant?: KineticTextVariant;
    splitBy?: "word" | "char";
    staggerMs?: number;
};
export declare const KineticText: import("react").ForwardRefExoticComponent<Omit<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>, "ref">, "children"> & {
    text: string;
    variant?: KineticTextVariant;
    splitBy?: "word" | "char";
    staggerMs?: number;
} & import("react").RefAttributes<HTMLSpanElement>>;
export type AnimatedNumberProps = Omit<ComponentPropsWithoutRef<"span">, "children"> & {
    value: number;
    durationMs?: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    format?: (value: number) => string;
};
export declare const AnimatedNumber: import("react").ForwardRefExoticComponent<Omit<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>, "ref">, "children"> & {
    value: number;
    durationMs?: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    format?: (value: number) => string;
} & import("react").RefAttributes<HTMLSpanElement>>;
export type MarqueeRibbonProps = ComponentPropsWithoutRef<"div"> & {
    items: readonly string[];
    speedSec?: number;
    reverse?: boolean;
    tone?: "ink" | "accent" | "paper";
};
export declare const MarqueeRibbon: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    items: readonly string[];
    speedSec?: number;
    reverse?: boolean;
    tone?: "ink" | "accent" | "paper";
} & import("react").RefAttributes<HTMLDivElement>>;
export type PageTransitionVariant = "ink-wipe" | "iris-circle" | "curtain-split" | "halftone-dissolve";
export type PageTransitionCurtainProps = ComponentPropsWithoutRef<"div"> & {
    active: boolean;
    variant?: PageTransitionVariant;
    label?: string;
};
export declare const PageTransitionCurtain: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    active: boolean;
    variant?: PageTransitionVariant;
    label?: string;
} & import("react").RefAttributes<HTMLDivElement>>;
export type ScreenFXKind = "flash" | "vignette" | "scanlines" | "speedlines-burst" | "chromatic-pulse";
export type ScreenFXOverlayProps = ComponentPropsWithoutRef<"div"> & {
    effect: ScreenFXKind;
    active?: boolean;
};
export declare const ScreenFXOverlay: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    effect: ScreenFXKind;
    active?: boolean;
} & import("react").RefAttributes<HTMLDivElement>>;
export type MorphButtonStatus = "idle" | "loading" | "success" | "error";
export type StateMorphButtonProps = Omit<ComponentPropsWithoutRef<"button">, "children"> & {
    status: MorphButtonStatus;
    idleLabel: string;
    loadingLabel?: string;
    successLabel?: string;
    errorLabel?: string;
    sfxPreset?: ProceduralSfxPreset;
};
export declare const StateMorphButton: import("react").ForwardRefExoticComponent<Omit<Omit<import("react").DetailedHTMLProps<import("react").ButtonHTMLAttributes<HTMLButtonElement>, HTMLButtonElement>, "ref">, "children"> & {
    status: MorphButtonStatus;
    idleLabel: string;
    loadingLabel?: string;
    successLabel?: string;
    errorLabel?: string;
    sfxPreset?: ProceduralSfxPreset;
} & import("react").RefAttributes<HTMLButtonElement>>;
export { buildMotionTimelineSvgGeometry, DEFAULT_MOTION_TIMELINE_KEYFRAMES, evaluateMotionTimeline, normalizeKeyframes, type MotionTimelineEvaluation, type MotionTimelineKeyframe, type MotionTimelineSvgGeometry, type MotionTimelineSvgNode, type MotionTimelineSvgOptions, type MotionTimelineSvgSegment, type NormalizedMotionKeyframe, } from "./timeline-math.js";
export { applyEasingPresetToKeyframes, buildEasingPreviewPathD, filterEasingPresets, getEasingPresetById, MOTION_EASING_CATEGORIES, MOTION_EASING_PRESETS, type MotionEasingApplyScope, type MotionEasingCategory, type MotionEasingPreset, } from "./easing-presets.js";
export { MotionTimeline, type MotionTimelineProps, type MotionTimelineSpeed, } from "../components/motion-timeline.js";
