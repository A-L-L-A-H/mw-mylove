import { type BuiltinSkinId, type SkinId, type SkinMetadata, type ThemeRegistry } from "./types.js";
export type { BuiltinSkinId, ColorMode, SkinDensity, SkinId, SkinMetadata, SkinSwatchPreview, ThemeRegistry, UserThemePreferences, } from "./types.js";
export { DEFAULT_THEME_STORAGE_KEY, ThemeProvider, useTheme, applyThemeState, type ThemeContextValue, type ThemeMode, type ThemeProviderProps, type ThemeState, } from "./provider.js";
export { GENRE_DNA_PRESETS, getGenreDnaPresetById, applyGenreDnaAttribute, type GenreDnaPreset, type GenreDnaPresetId, } from "./dna-presets.js";
export declare const DEFAULT_SKIN_ID: BuiltinSkinId;
export declare const BUILTIN_SKINS: readonly SkinMetadata[];
export declare function createThemeRegistry(initialSkins?: readonly SkinMetadata[], defaultSkinId?: SkinId): ThemeRegistry;
export declare const themeRegistry: ThemeRegistry;
export interface SkinInitScriptOptions {
    storageKey?: string;
}
export declare function createSkinInitScript(options?: SkinInitScriptOptions): string;
