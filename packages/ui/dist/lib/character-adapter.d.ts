export type CharacterClipFormat = "sprite-sequence" | "rig-optional" | (string & {});
export type CharacterPlaybackMode = "loop" | "ping-pong" | "one-shot";
export interface CharacterIdentity {
    readonly id: string;
    readonly slug: string;
    readonly label: string;
    readonly depictionPolicy: string;
    readonly canonicalSheet: string;
}
export interface CharacterClipFrame {
    readonly asset: string;
    readonly durationMs?: number;
    readonly width?: number;
    readonly height?: number;
}
export interface CharacterClipDescriptor {
    readonly id: string;
    readonly format: CharacterClipFormat;
    readonly frames: readonly (string | CharacterClipFrame)[];
    readonly fps?: number;
    readonly durationMs?: number;
    readonly mode?: CharacterPlaybackMode;
    readonly loop?: boolean;
    readonly pingPong?: boolean;
    readonly fallbackAsset: string;
    readonly staticFrameIndex?: number;
}
export interface CharacterPlaybackRequest {
    readonly characterId: string;
    readonly clipId: string;
    readonly timeMs: number;
    readonly reducedMotion?: boolean;
    readonly pinnedFrame?: number;
    readonly playbackRate?: number;
}
export interface CharacterResolveOptions {
    readonly reducedMotion?: boolean;
    readonly pinnedFrame?: number;
    readonly playbackRate?: number;
}
export interface CharacterResolvedFrame {
    readonly frameIndex: number;
    readonly asset: string;
    readonly isStaticFallback: boolean;
    readonly completed: boolean;
    readonly adapterKind: string;
}
export interface CharacterAdapter {
    readonly kind: CharacterClipFormat;
    supports(format: string): boolean;
    resolveFrame(clip: CharacterClipDescriptor, timeMs: number, options?: CharacterResolveOptions): CharacterResolvedFrame;
    dispose?(): void;
}
export interface CharacterAdapterRegistry {
    register(adapter: CharacterAdapter): void;
    unregister(kind: string): boolean;
    resolveAdapter(format: string): CharacterAdapter | null;
    resolveFrame(clip: CharacterClipDescriptor, timeMs: number, options?: CharacterResolveOptions): CharacterResolvedFrame;
    listAdapters(): readonly string[];
    dispose(): void;
}
export declare function createSpriteSequenceAdapter(): CharacterAdapter;
export declare function createCharacterAdapterRegistry(): CharacterAdapterRegistry;
