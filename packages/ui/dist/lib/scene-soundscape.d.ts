export type SceneAmbienceId = "moon-city-night" | "underground-hum" | "archive-quiet" | "street-rain";
export interface SceneSoundscapeOptions {
    maxVolume?: number;
    sources: Partial<Record<SceneAmbienceId, string>>;
}
export interface SceneSoundscapeController {
    activateUserGesture(): void;
    setMuted(muted: boolean): void;
    enterScene(id: SceneAmbienceId): void;
    stop(): void;
    dispose(): void;
    subscribe(listener: (snapshot: SceneSoundscapeSnapshot) => void): () => void;
}
export declare function createSceneSoundscapeController(options: SceneSoundscapeOptions): SceneSoundscapeController;
export interface SceneSoundscapeSnapshot {
    currentId?: SceneAmbienceId | null;
    activeSceneId?: SceneAmbienceId | null;
    muted: boolean;
    playing?: boolean;
    gestureActivated?: boolean;
    volume?: number;
}
