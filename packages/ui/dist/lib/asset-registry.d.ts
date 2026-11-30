import type { SpriteClipMetadata } from "../components/sprite-player.js";
export type CharacterId = "kuro-signal" | "vesper-ink" | "walter-white";
export declare const WALTER_EXPRESSIONS: readonly ["calm", "sweeping", "gloating", "victorious"];
export type WalterExpression = (typeof WALTER_EXPRESSIONS)[number];
export declare const KURO_EXPRESSIONS: readonly ["happy", "excited", "laughing", "angry", "confused", "thinking", "surprised", "sad", "crying", "sleepy", "curious", "celebrating", "embarrassed", "determined", "victory", "disappointed"];
export type KuroExpression = (typeof KURO_EXPRESSIONS)[number];
export declare const KURO_POSES: readonly ["standing", "sitting", "walking", "running", "jumping", "waving", "pointing", "reading", "gaming", "working", "holding-objects", "celebrating"];
export type KuroPose = (typeof KURO_POSES)[number];
export declare const STATE_ILLUSTRATIONS: readonly ["empty-dashboard", "no-search-results", "no-notifications", "empty-collection", "no-favorites", "no-messages", "no-activity", "first-time", "loading", "success", "error", "offline", "network-disconnected", "maintenance", "access-denied", "not-found", "unexpected-failure", "welcome", "onboarding", "discover", "explore", "profile", "achievement", "completion", "celebration"];
export type StateIllustrationSlug = (typeof STATE_ILLUSTRATIONS)[number];
export declare const STICKER_ASSETS: readonly ["speech-bubble-shout", "speech-bubble-thought", "comic-boom", "lightning-bolt", "riot-star", "street-flame", "pixel-heart", "hand-arrow", "paint-splash", "motion-burst", "torn-tape-x", "graffiti-crown"];
export type StickerSlug = (typeof STICKER_ASSETS)[number];
export declare const GAME_ASSETS: readonly ["avatar-kuro", "avatar-vesper", "avatar-frame-riot", "badge-signal-scout", "badge-archive-keeper", "badge-story-architect", "badge-zero-drift", "rank-rookie", "rank-vanguard", "rank-legend", "quest-banner", "reward-crate", "level-up-burst"];
export type GameAssetSlug = (typeof GAME_ASSETS)[number];
export declare const BACKGROUND_ASSETS: readonly ["riot-street-alley", "riot-arcade-workbench", "halftone-paper-light", "halftone-ink-dark"];
export type BackgroundSlug = (typeof BACKGROUND_ASSETS)[number];
export type BrandMarkVariant = "lockup" | "symbol" | "wordmark";
export type BrandMarkTone = "dark" | "light" | "mono-dark" | "mono-light";
export declare const KURO_CLIP_IDS: readonly ["idle", "blink", "wave", "celebrate", "think", "loading", "success", "error"];
export type KuroClipId = (typeof KURO_CLIP_IDS)[number];
export declare const RIOT_ALLEY_SCENE_PATH = "scenes/riot-alley-scene.json";
export declare const MOON_CITY_SCENE_PATH = "scenes/moon-city-scene.json";
export declare const SCENE_PATHS: {
    readonly "riot-alley": "scenes/riot-alley-scene.json";
    readonly "moon-city": "scenes/moon-city-scene.json";
};
export type SceneId = keyof typeof SCENE_PATHS;
export declare const EDITORIAL_ILLUSTRATIONS: readonly ["auth-login-desktop", "auth-login-mobile", "board-masthead", "editorial-archive", "editorial-knowledge", "editorial-people", "editorial-rain", "editorial-signal", "editorial-stories", "home-hero-desktop", "home-hero-mobile", "moon-city-orbit", "story-workbench-masthead"];
export type EditorialIllustrationSlug = (typeof EDITORIAL_ILLUSTRATIONS)[number];
export declare const LEGACY_STATE_ILLUSTRATIONS: readonly ["access-denied", "empty", "no-activity", "no-results", "not-found", "offline", "onboarding", "orbit-pattern"];
export type LegacyStateIllustrationSlug = (typeof LEGACY_STATE_ILLUSTRATIONS)[number];
export type LegacyStateTone = "dark" | "light";
export declare const MATERIAL_ASSETS: readonly ["brush-strip-long", "brush-strip-short", "doodle-arrow", "doodle-bolt", "doodle-crown", "doodle-smiley", "doodle-star", "folded-corner", "ink-splatter-md", "ink-splatter-sm", "motif-cross-out", "motif-eye-target", "motif-globe-grid", "motif-moon-phases", "motif-orbit", "motif-underline", "paper-note", "scuffed-border", "stamp-outline", "tape-strip", "tile-halftone", "tile-scratch", "tile-speckle", "torn-corner-bl", "torn-corner-br", "torn-corner-tl", "torn-corner-tr", "torn-edge-bottom", "torn-edge-left", "torn-edge-right", "torn-edge-top"];
export type MaterialSlug = (typeof MATERIAL_ASSETS)[number];
export declare const SOUND_ASSETS: readonly ["ambience-archive-quiet", "ambience-moon-city-night", "ambience-street-rain", "ambience-underground-hum", "ui-alert", "ui-signal", "ui-success"];
export type SoundSlug = (typeof SOUND_ASSETS)[number];
export declare const CREW_CLIP_IDS: readonly ["idle", "walk", "turn", "hair-move"];
export type CrewClipId = (typeof CREW_CLIP_IDS)[number];
export interface UniverseAssetLookupOptions {
    readonly basePath?: string;
    readonly format?: "webp" | "png";
}
export interface CharacterClipLookupOptions {
    readonly basePath?: string;
    readonly fps?: number;
    readonly durationMs?: number;
    readonly loop?: boolean;
    readonly pingPong?: boolean;
    readonly width?: number;
    readonly height?: number;
}
export interface ResolvedUniverseImage {
    readonly path: string;
    readonly fallbackPath: string;
    readonly src: string;
    readonly fallbackSrc: string;
    readonly alt: string;
}
export interface ResolvedUniverseSound {
    readonly path: string;
    readonly src: string;
    readonly label: string;
    readonly format: "wav";
}
export interface ResolvedCharacterClip extends SpriteClipMetadata {
    readonly characterId: "kuro-signal";
    readonly clipId: KuroClipId;
    readonly framePaths: readonly string[];
    readonly fallbackPath: string;
}
export interface ResolvedCrewClip extends SpriteClipMetadata {
    readonly characterId: "crew-01";
    readonly clipId: CrewClipId;
    readonly framePaths: readonly string[];
    readonly fallbackPath: string;
}
/** Resolve a canonical asset path against an optional app basePath (defaults to root '/'). */
export declare function resolveUniverseAsset(path: string, basePath?: string): string;
/** Resolve a character portrait asset (.webp primary with .png fallback). */
export declare function getCharacterPortrait(characterId: CharacterId, expression?: KuroExpression | WalterExpression, opts?: UniverseAssetLookupOptions): ResolvedUniverseImage;
/** Resolve a character full-body pose asset (.webp primary with .png fallback). */
export declare function getCharacterPose(characterId: CharacterId, pose?: KuroPose, opts?: UniverseAssetLookupOptions): ResolvedUniverseImage;
/** Resolve a state illustration asset (.webp). */
export declare function getStateIllustration(state: StateIllustrationSlug, opts?: UniverseAssetLookupOptions): ResolvedUniverseImage;
/** Resolve a sticker asset (.png). */
export declare function getStickerAsset(sticker: StickerSlug, opts?: UniverseAssetLookupOptions): ResolvedUniverseImage;
/** Resolve a game badge, rank, avatar, or reward asset (.png). */
export declare function getBadgeAsset(badge: GameAssetSlug, opts?: UniverseAssetLookupOptions): ResolvedUniverseImage;
/** Resolve a background texture or scene backdrop asset (.webp). */
export declare function getBackgroundAsset(bg: BackgroundSlug, opts?: UniverseAssetLookupOptions): ResolvedUniverseImage;
/** Resolve a canonical MoonWitness brand mark (.svg). */
export declare function getBrandMarkAsset(variant?: BrandMarkVariant, tone?: BrandMarkTone, opts?: UniverseAssetLookupOptions): ResolvedUniverseImage;
/** Resolve an editorial masthead, hero, or storytelling illustration (.webp). */
export declare function getEditorialIllustration(slug: EditorialIllustrationSlug, opts?: UniverseAssetLookupOptions): ResolvedUniverseImage;
/** Resolve a dark/light monochrome vector state illustration (.svg). */
export declare function getLegacyStateIllustration(slug: LegacyStateIllustrationSlug, tone?: LegacyStateTone, opts?: UniverseAssetLookupOptions): ResolvedUniverseImage;
/** Resolve a MoonWitness surface material, torn edge, doodle, or halftone tile (.svg). */
export declare function getMaterialAsset(material: MaterialSlug, opts?: UniverseAssetLookupOptions): ResolvedUniverseImage;
/** Resolve a MoonWitness UI sound cue or ambient audio loop (.wav). */
export declare function getSoundAsset(sound: SoundSlug, opts?: Pick<UniverseAssetLookupOptions, "basePath">): ResolvedUniverseSound;
/** Resolve a 4-frame sprite clip descriptor compatible with SpritePlayer. */
export declare function getCharacterClip(clipId: KuroClipId, opts?: CharacterClipLookupOptions): ResolvedCharacterClip;
/** Resolve a 4-frame vector animation clip for Crew 01 compatible with SpritePlayer. */
export declare function getCrewClip(clipId: CrewClipId, opts?: CharacterClipLookupOptions): ResolvedCrewClip;
