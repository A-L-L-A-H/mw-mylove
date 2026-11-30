export interface SceneHarnessState {
    reducedMotion?: boolean;
    paused?: boolean;
    fixedTimeMs?: number;
}
export declare function getActiveSceneHarness(): SceneHarnessState | undefined;
