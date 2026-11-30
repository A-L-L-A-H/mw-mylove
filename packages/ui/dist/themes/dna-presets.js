"use client";
export const GENRE_DNA_PRESETS = Object.freeze([
    Object.freeze({
        id: "signal-riot-zine",
        label: "Signal Riot Zine",
        badge: "ZINE",
        description: "Razor ink borders, Ben-Day halftone, electric magenta & canary punch.",
        skin: "moonwitness-riot",
        mode: "dark",
        density: "comfortable",
        motionProfile: "expressive",
        dnaAttribute: "signal-riot-zine",
    }),
    Object.freeze({
        id: "shonen-anime",
        label: "Shonen Anime",
        badge: "ANIME",
        description: "Manga ink paper, kinetic diagonal cut-ins, speedlines, and 12fps snaps.",
        skin: "moonwitness-ink",
        mode: "light",
        density: "comfortable",
        motionProfile: "cartoon",
        dnaAttribute: "shonen-anime",
    }),
    Object.freeze({
        id: "arcade-fighter",
        label: "Arcade Fighter",
        badge: "ARCADE",
        description: "Obsidian cyber-cabinet HUD, skewed combo meters, scanlines, and chromatic hit.",
        skin: "arcade-neon",
        mode: "dark",
        density: "compact",
        motionProfile: "expressive",
        dnaAttribute: "arcade-fighter",
    }),
    Object.freeze({
        id: "cozy-jrpg",
        label: "Cozy JRPG",
        badge: "JRPG",
        description: "Warm storybook parchment, gilded quest crests, and gentle dialogue cadence.",
        skin: "cozy-rpg",
        mode: "light",
        density: "comfortable",
        motionProfile: "subtle",
        dnaAttribute: "cozy-jrpg",
    }),
    Object.freeze({
        id: "saturday-cartoon",
        label: "Saturday Cartoon",
        badge: "TOON",
        description: "Chunky cel-shaded ink outlines, squash-stretch springs, and starburst SFX.",
        skin: "cartoon-pop",
        mode: "light",
        density: "comfortable",
        motionProfile: "cartoon",
        dnaAttribute: "saturday-cartoon",
    }),
]);
export function getGenreDnaPresetById(id) {
    if (!id)
        return undefined;
    return GENRE_DNA_PRESETS.find((preset) => preset.id === id);
}
export function applyGenreDnaAttribute(presetId, root = typeof document !== "undefined"
    ? document.documentElement
    : null) {
    if (!root)
        return;
    if (!presetId) {
        delete root.dataset.dna;
        return;
    }
    root.dataset.dna = presetId;
}





