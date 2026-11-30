import { type ReactNode } from "react";
import type { SkinDensity, SkinId } from "./types.js";
export declare const DEFAULT_THEME_STORAGE_KEY = "mw-ui-theme";
export type ThemeMode = "light" | "dark" | "high-contrast";
export interface ThemeState {
    mode: ThemeMode;
    skin: SkinId;
    density: SkinDensity;
}
export interface ThemeContextValue extends ThemeState {
    setMode: (mode: ThemeMode) => void;
    setSkin: (skin: SkinId) => void;
    setDensity: (density: SkinDensity) => void;
    toggleDark: () => void;
}
export interface ThemeProviderProps {
    children: ReactNode;
    defaultMode?: ThemeMode;
    defaultSkin?: SkinId;
    defaultDensity?: SkinDensity;
    storageKey?: string;
    targetElement?: HTMLElement | null;
}
export declare function applyThemeState(state: ThemeState, root?: HTMLElement | null): void;
export declare function ThemeProvider({ children, defaultMode, defaultSkin, defaultDensity, storageKey, targetElement, }: ThemeProviderProps): import("react").JSX.Element;
export declare function useTheme(): ThemeContextValue;
