import { type RefObject } from "react";
export type ScenePlaybackState = "idle" | "playing" | "paused" | "static" | "completed" | "disposed";
export interface ScenePlaybackScheduler {
    requestAnimationFrame?: (callback: (timestamp: number) => void) => number;
    cancelAnimationFrame?: (handle: number) => void;
    now?: () => number;
}
export interface SceneObserverIntersectionEntry {
    readonly isIntersecting: boolean;
    readonly intersectionRatio?: number;
}
export interface SceneObserverIntersectionLike {
    observe(target: Element): void;
    disconnect(): void;
}
export interface SceneObserverMediaQueryLike {
    readonly matches: boolean;
    addEventListener?: (type: "change", listener: (event: {
        matches: boolean;
    }) => void) => void;
    removeEventListener?: (type: "change", listener: (event: {
        matches: boolean;
    }) => void) => void;
    addListener?: (listener: (event: {
        matches: boolean;
    }) => void) => void;
    removeListener?: (listener: (event: {
        matches: boolean;
    }) => void) => void;
}
export interface SceneObserverDocumentLike {
    readonly hidden?: boolean;
    addEventListener(type: "visibilitychange", listener: () => void): void;
    removeEventListener(type: "visibilitychange", listener: () => void): void;
}
export interface SceneObserverWindow {
    IntersectionObserver?: new (callback: (entries: readonly SceneObserverIntersectionEntry[]) => void, options?: {
        threshold?: number | number[];
    }) => SceneObserverIntersectionLike;
    matchMedia?: (query: string) => SceneObserverMediaQueryLike;
    document?: SceneObserverDocumentLike;
}
export interface ScenePlaybackOptions {
    readonly durationMs?: number;
    readonly loop?: boolean;
    readonly playbackRate?: number;
    readonly initialTimeMs?: number;
    readonly autoPlay?: boolean;
    readonly reducedMotion?: boolean;
    readonly pauseOffscreen?: boolean;
    readonly visible?: boolean;
    readonly documentHidden?: boolean;
    readonly staticFallbackTimeMs?: number;
    readonly scheduler?: ScenePlaybackScheduler;
}
export interface ScenePlaybackSnapshot {
    readonly timeMs: number;
    readonly durationMs: number | null;
    readonly progress: number;
    readonly requestedPlaying: boolean;
    readonly effectiveState: ScenePlaybackState;
    readonly reducedMotion: boolean;
    readonly visible: boolean;
    readonly documentHidden: boolean;
    readonly disposed: boolean;
    readonly activeHandleCount: number;
}
export type ScenePlaybackListener = (snapshot: ScenePlaybackSnapshot) => void;
export interface ScenePlaybackController {
    play(): void;
    pause(): void;
    seek(timeMs: number): void;
    reset(): void;
    step(deltaMs: number): ScenePlaybackSnapshot;
    setReducedMotion(reduced: boolean): void;
    setVisible(visible: boolean): void;
    setDocumentHidden(hidden: boolean): void;
    subscribe(listener: ScenePlaybackListener): () => void;
    getSnapshot(): ScenePlaybackSnapshot;
    attachObservers(element: Element | null, win?: SceneObserverWindow): () => void;
    dispose(): void;
}
export interface UseScenePlaybackOptions extends ScenePlaybackOptions {
    readonly targetRef?: RefObject<Element | null>;
    readonly respectHarness?: boolean;
}
export interface UseScenePlaybackResult {
    readonly snapshot: ScenePlaybackSnapshot;
    readonly controller: ScenePlaybackController;
    readonly ref: (element: Element | null) => void;
}
export declare function createScenePlaybackController(options?: ScenePlaybackOptions): ScenePlaybackController;
export declare function useScenePlayback(options?: UseScenePlaybackOptions): UseScenePlaybackResult;
