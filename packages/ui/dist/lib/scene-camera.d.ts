export interface CameraState {
    readonly x: number;
    readonly y: number;
    readonly zoom: number;
}
export interface CameraBounds {
    readonly minX: number;
    readonly maxX: number;
    readonly minY: number;
    readonly maxY: number;
    readonly minZoom: number;
    readonly maxZoom: number;
}
export interface ParallaxInput {
    readonly x: number;
    readonly y: number;
}
export interface ParallaxOffset {
    readonly translateX: number;
    readonly translateY: number;
}
export interface SceneCameraOptions {
    readonly bounds?: Partial<CameraBounds>;
    readonly initial?: Partial<CameraState>;
    readonly reducedMotion?: boolean;
    readonly operationalMode?: boolean;
    readonly pointerStrength?: number;
    readonly scrollStrength?: number;
    readonly panStep?: number;
    readonly zoomStep?: number;
}
export interface KeyboardCameraActionOptions {
    readonly panStep?: number;
    readonly zoomStep?: number;
    readonly reducedMotion?: boolean;
    readonly operationalMode?: boolean;
}
export interface KeyboardCameraActionResult {
    readonly handled: boolean;
    readonly state: CameraState;
}
export interface KeyboardEventLike {
    readonly key: string;
    preventDefault?: () => void;
}
export type SceneCameraListener = (state: CameraState) => void;
export interface SceneCameraController {
    getState(): CameraState;
    getRawState(): CameraState;
    getBounds(): CameraBounds;
    setCamera(next: Partial<CameraState>): CameraState;
    panBy(deltaX: number, deltaY: number): CameraState;
    zoomBy(deltaZoom: number): CameraState;
    setPointer(normalizedX: number, normalizedY: number): CameraState;
    setScrollProgress(progress: number): CameraState;
    setReducedMotion(reduced: boolean): CameraState;
    setOperationalMode(operational: boolean): CameraState;
    handleKeyDown(event: KeyboardEventLike): KeyboardCameraActionResult;
    reset(): CameraState;
    computeParallax(parallax: ParallaxInput, maxShiftPx?: number): ParallaxOffset;
    subscribe(listener: SceneCameraListener): () => void;
    dispose(): void;
}
export declare function computeLayerParallax(camera: CameraState, parallax: ParallaxInput, options?: {
    readonly reducedMotion?: boolean;
    readonly operationalMode?: boolean;
    readonly maxShiftPx?: number;
}): ParallaxOffset;
export declare function applyKeyboardCameraAction(state: CameraState, key: string, bounds?: Partial<CameraBounds>, options?: KeyboardCameraActionOptions): KeyboardCameraActionResult;
export declare function createSceneCameraController(options?: SceneCameraOptions): SceneCameraController;
