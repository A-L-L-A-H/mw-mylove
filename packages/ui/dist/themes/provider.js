"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, } from "react";
export const DEFAULT_THEME_STORAGE_KEY = "mw-ui-theme";
const DEFAULT_THEME_STATE = {
    mode: "light",
    skin: "moonwitness-ink",
    density: "comfortable",
};
export function applyThemeState(state, root = typeof document !== "undefined"
    ? document.documentElement
    : null) {
    if (!root)
        return;
    root.dataset.theme = state.mode;
    root.dataset.skin = state.skin;
    root.dataset.density = state.density;
    root.classList.toggle("dark", state.mode === "dark");
    root.classList.toggle("high-contrast", state.mode === "high-contrast");
}
const ThemeContext = createContext(null);
function readStoredTheme(storageKey, fallback) {
    if (!storageKey || typeof window === "undefined")
        return fallback;
    try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw)
            return fallback;
        const parsed = JSON.parse(raw);
        const mode = parsed.mode === "light" ||
            parsed.mode === "dark" ||
            parsed.mode === "high-contrast"
            ? parsed.mode
            : fallback.mode;
        const density = parsed.density === "compact" || parsed.density === "comfortable"
            ? parsed.density
            : fallback.density;
        const skin = typeof parsed.skin === "string" && parsed.skin
            ? parsed.skin
            : fallback.skin;
        return { mode, skin, density };
    }
    catch {
        return fallback;
    }
}
export function ThemeProvider({ children, defaultMode = DEFAULT_THEME_STATE.mode, defaultSkin = DEFAULT_THEME_STATE.skin, defaultDensity = DEFAULT_THEME_STATE.density, storageKey, targetElement, }) {
    const [state, setState] = useState(() => readStoredTheme(storageKey, {
        mode: defaultMode,
        skin: defaultSkin,
        density: defaultDensity,
    }));
    useEffect(() => {
        const root = targetElement ??
            (typeof document !== "undefined" ? document.documentElement : null);
        applyThemeState(state, root);
        if (storageKey && typeof window !== "undefined") {
            try {
                window.localStorage.setItem(storageKey, JSON.stringify(state));
            }
            catch {
                // Ignore storage quota / private mode failures.
            }
        }
    }, [state, storageKey, targetElement]);
    const setMode = useCallback((mode) => {
        setState((current) => ({ ...current, mode }));
    }, []);
    const setSkin = useCallback((skin) => {
        setState((current) => ({ ...current, skin }));
    }, []);
    const setDensity = useCallback((density) => {
        setState((current) => ({ ...current, density }));
    }, []);
    const toggleDark = useCallback(() => {
        setState((current) => ({
            ...current,
            mode: current.mode === "dark" ? "light" : "dark",
        }));
    }, []);
    const value = useMemo(() => ({
        ...state,
        setMode,
        setSkin,
        setDensity,
        toggleDark,
    }), [state, setMode, setSkin, setDensity, toggleDark]);
    return (_jsx(ThemeContext.Provider, { value: value, children: children }));
}
export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider.");
    }
    return context;
}




