export type MotionEasingName = "linear" | "ease-out" | "ease-in-out" | "ease-in-cubic" | "ease-out-cubic" | "ease-in-out-cubic" | "ease-out-expo" | "ease-in-back" | "ease-out-back" | "ease-in-out-back" | "spring" | "overshoot" | "bounce" | "elastic" | "anticipation" | "steps-8" | "steps-12" | "steps-24";
export type MotionProfile = "off" | "subtle" | "expressive" | "cartoon";
export type LipSyncPhoneme = "closed" | "small" | "wide" | "o-shape";
export interface SpringConfig {
    readonly stiffness?: number;
    readonly damping?: number;
    readonly mass?: number;
    readonly precision?: number;
}
export interface SpringState {
    readonly value: number;
    readonly velocity: number;
    readonly settled: boolean;
}
export interface CameraShakeOffset {
    readonly x: number;
    readonly y: number;
    readonly rotateDeg: number;
}
export declare const MOTION_EASING_NAMES: readonly MotionEasingName[];
export declare const MOTION_PROFILE_SCALES: Readonly<Record<MotionProfile, number>>;
export declare function clampUnit(value: number): number;
export declare function evaluateEasing(progress: number, easing?: MotionEasingName): number;
export declare function sampleEasingCurve(easing: MotionEasingName, samples?: number): readonly {
    readonly t: number;
    readonly y: number;
}[];
export declare function stepSpring(current: number, target: number, velocity: number, dtSeconds: number, config?: SpringConfig): SpringState;
export declare function computeCameraShakeOffset(elapsedMs: number, durationMs: number, intensityPx?: number, seed?: number): CameraShakeOffset;
export declare function computeLipSyncPhoneme(text: string, visibleChars: number, speaking: boolean): LipSyncPhoneme;
