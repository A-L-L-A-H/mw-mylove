import { type MotionEasingName } from "./physics.js";
export interface MotionTimelineKeyframe {
    readonly id: string;
    readonly label: string;
    readonly at: number;
    readonly value: number;
    readonly easing?: MotionEasingName;
}
export interface NormalizedMotionKeyframe {
    readonly id: string;
    readonly label: string;
    readonly at: number;
    readonly value: number;
    readonly easing: MotionEasingName;
}
export interface MotionTimelineEvaluation {
    readonly progress: number;
    readonly value: number;
    readonly segmentIndex: number;
    readonly segmentProgress: number;
    readonly easing: MotionEasingName;
    readonly activeKeyframe: NormalizedMotionKeyframe;
    readonly nextKeyframe: NormalizedMotionKeyframe;
}
export interface MotionTimelineSvgOptions {
    readonly width?: number;
    readonly height?: number;
    readonly padX?: number;
    readonly padY?: number;
    readonly samplesPerSegment?: number;
    readonly defaultEasing?: MotionEasingName;
}
export interface MotionTimelineSvgNode {
    readonly id: string;
    readonly label: string;
    readonly at: number;
    readonly value: number;
    readonly x: number;
    readonly y: number;
    readonly easing: MotionEasingName;
}
export interface MotionTimelineSvgSegment {
    readonly index: number;
    readonly fromId: string;
    readonly toId: string;
    readonly fromAt: number;
    readonly toAt: number;
    readonly easing: MotionEasingName;
    readonly d: string;
    readonly midX: number;
    readonly midY: number;
}
export interface MotionTimelineSvgGeometry {
    readonly width: number;
    readonly height: number;
    readonly padX: number;
    readonly padY: number;
    readonly plotTop: number;
    readonly plotBottom: number;
    readonly plotLeft: number;
    readonly plotRight: number;
    readonly zeroY: number;
    readonly oneY: number;
    readonly fullPathD: string;
    readonly elapsedPathD: string;
    readonly areaPathD: string;
    readonly segmentPaths: readonly MotionTimelineSvgSegment[];
    readonly keyframeNodes: readonly MotionTimelineSvgNode[];
    readonly playhead: {
        readonly x: number;
        readonly y: number;
        readonly value: number;
    };
}
export declare const DEFAULT_MOTION_TIMELINE_KEYFRAMES: readonly MotionTimelineKeyframe[];
export declare function normalizeKeyframes(keyframes?: readonly MotionTimelineKeyframe[], defaultEasing?: MotionEasingName): readonly NormalizedMotionKeyframe[];
export declare function evaluateMotionTimeline(keyframes: readonly MotionTimelineKeyframe[] | undefined, progress: number, defaultEasing?: MotionEasingName): MotionTimelineEvaluation;
export declare function buildMotionTimelineSvgGeometry(keyframes: readonly MotionTimelineKeyframe[] | undefined, progress: number, options?: MotionTimelineSvgOptions): MotionTimelineSvgGeometry;
