"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { SoundProvider } from "./components/audio.js";
import { TooltipProvider } from "./components/tooltip.js";
import { PixelFxProvider } from "./pixelfx.js";
import { ThemeProvider, } from "./themes.js";
/**
 * Single zero-config root provider for `@moonwitness/ui`.
 * Bundles ThemeProvider (Empire of Light dark obsidian default), PixelFxProvider,
 * SoundProvider, and TooltipProvider in one wrapper so beginners never juggle nested providers.
 */
export function MoonWitnessProvider({ mode = "dark", skin = "empire-of-light", density = "comfortable", fx = true, fxPalette = "default", fxQuality = "balanced", children, }) {
    return (_jsx(ThemeProvider, { defaultMode: mode, defaultSkin: skin, defaultDensity: density, children: _jsx(PixelFxProvider, { defaultEnabled: fx, defaultPalette: fxPalette, defaultQuality: fxQuality, children: _jsx(SoundProvider, { children: _jsx(TooltipProvider, { children: children }) }) }) }));
}
/** Ergonomic alias for MoonWitnessProvider. */
export const EmpireProvider = MoonWitnessProvider;





