export type ColorMode = "light" | "dark";
export type ThemeMode = ColorMode | "high-contrast";
export type SkinDensity = "comfortable" | "compact";
export type BuiltinSkinId = "moonwitness-ink" | "moonwitness-compact" | "moonwitness-high-contrast" | "moonwitness-riot" | "cartoon-pop" | "arcade-neon" | "clean-motion" | "cozy-rpg";
export type SkinId = BuiltinSkinId | (string & {});
export interface SkinSwatchPreview {
    readonly background: string;
    readonly surface: string;
    readonly foreground: string;
    readonly accent: string;
}
export interface SkinMetadata {
    readonly id: SkinId;
    readonly label: string;
    readonly description: string;
    readonly supportedModes: readonly ColorMode[];
    readonly supportedDensities: readonly SkinDensity[];
    readonly defaultMode: ColorMode;
    readonly defaultDensity: SkinDensity;
    readonly swatch: SkinSwatchPreview;
}
export interface UserThemePreferences {
    readonly skin: SkinId;
    readonly theme_mode: ColorMode;
    readonly density: SkinDensity;
}
export interface ThemeRegistry {
    readonly defaultSkinId: SkinId;
    register(skin: SkinMetadata): void;
    get(id: string): SkinMetadata | undefined;
    resolve(id?: string | null): SkinMetadata;
    list(): readonly SkinMetadata[];
    has(id: string): boolean;
    isModeSupported(skinId: string, mode: ColorMode): boolean;
    isDensitySupported(skinId: string, density: SkinDensity): boolean;
    normalizePreferences(preferences?: Partial<UserThemePreferences> | null): UserThemePreferences;
}
export declare function isColorMode(value: unknown): value is ColorMode;
export declare function isThemeMode(value: unknown): value is ThemeMode;
export declare function isSkinDensity(value: unknown): value is SkinDensity;
export declare const SKIN_ID_PATTERN: RegExp;
export declare function isSkinMetadata(value: unknown): value is SkinMetadata;
