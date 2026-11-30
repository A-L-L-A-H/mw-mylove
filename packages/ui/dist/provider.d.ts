import type { ReactNode } from "react";
import { type PixelFxQualityTier } from "./pixelfx.js";
import type { EmpirePaletteId } from "./pixelfx-registry.js";
import { type SkinDensity, type SkinId, type ThemeMode } from "./themes.js";
export interface MoonWitnessProviderProps {
    /** Color mode. Defaults to `"dark"` (Empire of Light obsidian ink). */
    mode?: ThemeMode;
    /** Design skin. Defaults to `"empire-of-light"`. */
    skin?: SkinId;
    /** Spacing density. Defaults to `"comfortable"`. */
    density?: SkinDensity;
    /** Enables procedural patch-gg/pixelfx layers globally. Defaults to `true` (respecting reduced-motion). */
    fx?: boolean;
    /** Optional global PixelFX palette override. Defaults to `"default"`. */
    fxPalette?: EmpirePaletteId;
    /** PixelFX performance tier. Defaults to `"balanced"`. */
    fxQuality?: PixelFxQualityTier;
    children: ReactNode;
}
/**
 * Single zero-config root provider for `@moonwitness/ui`.
 * Bundles ThemeProvider (Empire of Light dark obsidian default), PixelFxProvider,
 * SoundProvider, and TooltipProvider in one wrapper so beginners never juggle nested providers.
 */
export declare function MoonWitnessProvider({ mode, skin, density, fx, fxPalette, fxQuality, children, }: MoonWitnessProviderProps): import("react").JSX.Element;
/** Ergonomic alias for MoonWitnessProvider. */
export declare const EmpireProvider: typeof MoonWitnessProvider;
