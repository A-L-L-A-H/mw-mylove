"use client";
export function isColorMode(value) {
    return value === "light" || value === "dark";
}
export function isThemeMode(value) {
    return isColorMode(value) || value === "high-contrast";
}
export function isSkinDensity(value) {
    return value === "comfortable" || value === "compact";
}
export const SKIN_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function isSkinMetadata(value) {
    if (typeof value !== "object" || value === null)
        return false;
    const candidate = value;
    if (typeof candidate.id !== "string" || !SKIN_ID_PATTERN.test(candidate.id))
        return false;
    if (typeof candidate.label !== "string" ||
        candidate.label.trim().length === 0)
        return false;
    if (typeof candidate.description !== "string")
        return false;
    if (!Array.isArray(candidate.supportedModes) ||
        candidate.supportedModes.length === 0 ||
        !candidate.supportedModes.every(isColorMode)) {
        return false;
    }
    if (!Array.isArray(candidate.supportedDensities) ||
        candidate.supportedDensities.length === 0 ||
        !candidate.supportedDensities.every(isSkinDensity)) {
        return false;
    }
    if (!isColorMode(candidate.defaultMode))
        return false;
    if (!isSkinDensity(candidate.defaultDensity))
        return false;
    if (!candidate.supportedModes.includes(candidate.defaultMode))
        return false;
    if (!candidate.supportedDensities.includes(candidate.defaultDensity))
        return false;
    if (typeof candidate.swatch !== "object" || candidate.swatch === null)
        return false;
    const swatch = candidate.swatch;
    return (typeof swatch.background === "string" &&
        typeof swatch.surface === "string" &&
        typeof swatch.foreground === "string" &&
        typeof swatch.accent === "string");
}





