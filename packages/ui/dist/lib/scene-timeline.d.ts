export type TimelineStatus = "idle" | "running" | "paused" | "completed";
export interface SceneTimelineTrack {
    id: string;
    startMs: number;
    durationMs: number;
    kind: string;
    triggers?: string[];
}
export interface SceneTimelineSnapshot {
    status: TimelineStatus;
    timeMs: number;
}
export interface SceneTimelineController {
    getState(): SceneTimelineSnapshot;
    seek(ms: number): void;
    advance(deltaMs: number): void;
    restart(): void;
    complete(): void;
    subscribe(listener: (snap: SceneTimelineSnapshot) => void): () => void;
    dispose(): void;
}
export declare function createSceneTimeline(config: {
    totalDurationMs: number;
    tracks: readonly SceneTimelineTrack[];
}): SceneTimelineController;
