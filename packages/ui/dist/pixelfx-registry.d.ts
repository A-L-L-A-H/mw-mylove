export type EmpirePaletteId = "default" | "empire-yellow" | "neon-magenta" | "cyber-cyan" | "gold-scripture" | "moon-silver" | "mythos-violet";
export interface EmpirePalettePreset {
    readonly id: EmpirePaletteId;
    readonly label: string;
    readonly swatch: string;
    readonly colors: readonly string[] | null;
}
export declare const EMPIRE_PIXELFX_PALETTES: readonly EmpirePalettePreset[];
export type PixelFxEffectId = "shadow/eclipse" | "lightning/tesla-coil" | "holy/blessing" | "nature/healing-bloom" | "explosions/cartoon-pow" | "ui/confetti" | "arcane/magic-circle-cast" | "shadow/hex-sigil" | "holy/feather-burst" | "weather/shooting-stars" | "weather/cherry-blossoms" | "weather/aurora" | "weather/god-rays" | "weather/rain" | "weather/fireflies" | "holy/halo" | "holy/sunburst" | "lightning/spark-arc" | "lightning/zap-hit" | "scifi/hologram" | "scifi/glitch" | "melee/double-slash" | "impacts/impact-frame" | "ui/level-up" | "transitions/glitch-wipe" | "transitions/slash-wipe" | "transitions/burn-away" | "transitions/diamond-wipe";
export type PixelFxTransitionEffectId = "transitions/glitch-wipe" | "transitions/slash-wipe" | "transitions/burn-away" | "transitions/diamond-wipe";
export type PixelFxInteractionPreset = "click-spark" | "cta-pow" | "hover-aura" | "success-bloom" | "destructive-glitch" | "holy-blessing" | "level-up";
export interface PixelFxInteractionConfig {
    readonly id: PixelFxInteractionPreset;
    readonly label: string;
    readonly effectId: PixelFxEffectId;
    readonly paletteId: EmpirePaletteId;
    readonly speed: number;
    readonly lightK: number;
}
export declare const UI_INTERACTION_PIXELFX_PRESETS: Record<PixelFxInteractionPreset, PixelFxInteractionConfig>;
export type SceneParticlePresetKey = "rain" | "dust" | "stars" | "sparks";
export type SceneParticleIntensityKey = "subtle" | "medium" | "intense";
export interface ResolvedSceneParticleFx {
    readonly preset: SceneParticlePresetKey;
    readonly effectId: PixelFxEffectId;
    readonly paletteId: EmpirePaletteId;
    readonly layer: "front" | "all";
    readonly speed: number;
    readonly lightK: number;
    readonly opacity: number;
    readonly seed: number;
}
export declare const SCENE_PARTICLE_PIXELFX_MAP: Record<SceneParticlePresetKey, {
    readonly effectId: PixelFxEffectId;
    readonly paletteId: EmpirePaletteId;
    readonly layer: "front" | "all";
    readonly seed: number;
}>;
export declare function resolveSceneParticleFx(preset: SceneParticlePresetKey, intensity?: SceneParticleIntensityKey): ResolvedSceneParticleFx;
export type ComicTransitionVariantKey = "ink-wipe" | "panel-reveal" | "cut-impact" | "soft";
export interface ResolvedSceneTransitionFx {
    readonly variant: ComicTransitionVariantKey;
    readonly effectId: PixelFxTransitionEffectId;
    readonly paletteId: EmpirePaletteId;
    readonly speed: number;
    readonly lightK: number;
}
export declare const SCENE_TRANSITION_PIXELFX_MAP: Record<ComicTransitionVariantKey, ResolvedSceneTransitionFx>;
export declare function resolveSceneTransitionFx(variant: ComicTransitionVariantKey): ResolvedSceneTransitionFx;
export declare function resolveInteractionFx(preset: PixelFxInteractionPreset): PixelFxInteractionConfig;
export type ComponentFxKind = "button" | "card" | "panel" | "alert" | "badge" | "section-ribbon" | "progress" | "spinner" | "switch" | "checkbox" | "tabs" | "dialog" | "riot-sticker" | "quest-card" | "metric-tile" | "empty-state" | "update-banner" | "stat-gauge" | "boss-health-bar" | "loot-reveal-card" | "combo-counter" | "achievement-toast" | "cartoon-rig" | "onomatopoeia" | "anime-cut-in" | "episode-title-card" | "accordion" | "artwork-frame" | "audio" | "avatar" | "brand-mark" | "breadcrumbs" | "character-badge" | "character-preview" | "character-stage" | "chart" | "comic-panel" | "comic-theater" | "command" | "confirm-dialog" | "copy-button" | "date-picker" | "dropdown-menu" | "effects" | "epistemic-branch-panel" | "error-state" | "field" | "filter-facet-bar" | "inbox-popover" | "input" | "kanban-board" | "label" | "layered-scene" | "log-console" | "mode-picker" | "number-input" | "page-header" | "pagination" | "paper-note" | "popover" | "radio-group" | "select-field" | "select" | "separator" | "sheet" | "skeleton" | "sketch-annotation" | "smart-button-box" | "speech-bubble" | "sprite-player" | "status-bar" | "table" | "tag-input" | "textarea" | "toast" | "toolbar" | "tooltip" | "appearance-menu" | "dna-icon" | "motion-timeline" | "status-pill" | "xv-primitives";
export type ComponentFxMode = "burst" | "hover" | "ambient";
export type PixelFxProp = boolean | "auto" | PixelFxEffectId | PixelFxInteractionPreset;
export interface ResolvedComponentFx {
    readonly kind: ComponentFxKind;
    readonly effectId: PixelFxEffectId;
    readonly paletteId: EmpirePaletteId;
    readonly mode: ComponentFxMode;
    readonly speed: number;
    readonly lightK: number;
    readonly layer: "front" | "all";
    readonly seed: number;
}
export declare const COMPONENT_PIXELFX_MAP: Record<ComponentFxKind, ResolvedComponentFx>;
export declare function resolveComponentPixelFx(kind: ComponentFxKind, variant?: string): ResolvedComponentFx;
/**
 * Resolves a universal `fx` prop (`false | true | "auto" | PixelFxInteractionPreset | PixelFxEffectId`)
 * into either `null` (disabled) or a concrete `ResolvedComponentFx`.
 */
export declare function resolveComponentFxProp(kind: ComponentFxKind, variant?: string, fx?: PixelFxProp): ResolvedComponentFx | null;
export type ButtonFxMode = "living" | "reactive" | "burst";
export interface ResolvedButtonPixelFxLifecycle {
    readonly mode: ButtonFxMode;
    readonly ambient: ResolvedComponentFx;
    readonly hover: ResolvedComponentFx;
    readonly burst: ResolvedComponentFx;
    readonly loading: ResolvedComponentFx;
}
/**
 * Resolves the full 4-state patch-gg/pixelfx lifecycle (ambient idle, hover/focus charge,
 * pointer-origin click burst, and arcane loading rune) for any Button variant.
 */
export declare function resolveButtonPixelFxLifecycle(variant?: string, fx?: PixelFxProp, mode?: ButtonFxMode): ResolvedButtonPixelFxLifecycle | null;
export interface WorldPixelFxConfig {
    readonly worldId: string;
    readonly effectId: PixelFxEffectId;
    readonly label: string;
    readonly paletteId: EmpirePaletteId;
    readonly layer: "front" | "all";
    readonly speed: number;
    readonly seed: number;
}
export declare const WORLD_PIXELFX_MAP: Record<string, WorldPixelFxConfig>;
export interface StudioEffectItem {
    readonly id: PixelFxEffectId;
    readonly name: string;
    readonly category: "weather" | "holy" | "lightning" | "explosions" | "arcane" | "shadow" | "nature" | "scifi" | "melee" | "impacts" | "ui" | "transitions";
    readonly recommendedPalette: EmpirePaletteId;
    readonly defaultLayer: "front" | "all";
    readonly blurb: string;
}
export declare const PIXELFX_STUDIO_CATALOG: readonly StudioEffectItem[];
export declare function resolveEmpirePalette(paletteId: EmpirePaletteId): readonly string[] | undefined;
export interface EmpireSearchWorld {
    readonly id: string;
    readonly num: string;
    readonly name: string;
    readonly summary: string;
    readonly sectionId: string;
    readonly sectionLabel: string;
    readonly lines: readonly string[];
}
export interface EmpireSearchSection {
    readonly id: string;
    readonly label: string;
    readonly description: string;
}
export interface EmpireSearchHit {
    readonly kind: "world" | "docs";
    readonly id: string;
    readonly title: string;
    readonly subtitle: string;
    readonly targetSectionId: string;
    readonly worldId?: string;
}
export declare function searchEmpireRegistry(query: string, worlds: readonly EmpireSearchWorld[], sections: readonly EmpireSearchSection[], maxResults?: number): EmpireSearchHit[];
export declare function buildPixelFxSnippet(effectId: PixelFxEffectId, paletteId: EmpirePaletteId, seed: number, flip: boolean): string;
