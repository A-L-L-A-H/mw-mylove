export type SfxName = "success" | "alert" | "signal";
export declare const SOUND_PREFERENCE_KEY = "mw-ui-sound-enabled";
type SoundStorage = {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
};
type AudioPlayback = {
    preload: string;
    volume: number;
    ended: boolean;
    onended: ((event: Event) => unknown) | null;
    play: () => Promise<unknown>;
};
export declare function getGlobalAudioEnabled(): boolean;
export declare function setGlobalAudioEnabled(enabled: boolean): void;
export declare function subscribeAudioPreference(listener: (enabled: boolean) => void): () => void;
export declare function readSoundPreference(storage: SoundStorage): boolean;
export declare function persistSoundPreference(storage: SoundStorage, enabled: boolean): void;
export declare function playCatalogSound(name: SfxName, enabled: boolean, ready: boolean, createAudio: (source: string) => AudioPlayback): void;
export type ProceduralSfxPreset = "click-soft" | "toggle-pop" | "drawer-whoosh" | "success-chime" | "error-bonk" | "hit-impact" | "coin-pickup" | "level-up" | "dialogue-blip" | "boing" | "zip" | "splat" | "rimshot" | "cut-in-slash" | "boss-break" | "gacha-fanfare" | "trophy-unlock";
export declare const PROCEDURAL_SFX_PRESETS: readonly ProceduralSfxPreset[];
export declare function playProceduralSfx(preset: ProceduralSfxPreset, enabled: boolean, ready?: boolean, pitchMultiplier?: number): boolean;
export {};
