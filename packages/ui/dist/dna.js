"use client";
import { jsx as _jsx } from "react/jsx-runtime";
export const GENRE_DNA_PRESETS = [
    {
        id: "zine-riot",
        label: "Zine Riot",
        description: "Neo-Manga paper cream, bold ink frames, and punchy magenta stamps.",
        skin: "moonwitness-ink",
        mode: "light",
        density: "comfortable",
        motionProfile: "expressive",
        dnaAttribute: "zine-riot",
    },
    {
        id: "shonen-anime",
        label: "Shonen Anime",
        description: "Heavy cel borders, 12fps cartoon cadence, and diagonal speedlines.",
        skin: "cartoon-pop",
        mode: "dark",
        density: "comfortable",
        motionProfile: "cartoon",
        dnaAttribute: "shonen-anime",
    },
    {
        id: "tactical-hud",
        label: "Tactical HUD",
        description: "Compact arcade-neon dark cockpit with razor focus accents.",
        skin: "arcade-neon",
        mode: "dark",
        density: "compact",
        motionProfile: "subtle",
        dnaAttribute: "tactical-hud",
    },
    {
        id: "cozy-story",
        label: "Cozy RPG",
        description: "Warm story-book surfaces with gentle responsive spring motion.",
        skin: "cozy-rpg",
        mode: "light",
        density: "comfortable",
        motionProfile: "subtle",
        dnaAttribute: "cozy-story",
    },
];
export function applyGenreDnaAttribute(dna) {
    if (typeof document === "undefined")
        return;
    if (!dna) {
        delete document.documentElement.dataset.dna;
    }
    else {
        document.documentElement.dataset.dna = dna;
    }
}
const TONE_MAP = {
    primary: { bg: "var(--mw-primary)", fg: "var(--mw-primary-foreground)" },
    magenta: { bg: "var(--mw-magenta)", fg: "var(--mw-on-magenta)" },
    cyan: { bg: "var(--mw-cyan)", fg: "var(--mw-on-accent)" },
    violet: { bg: "var(--mw-violet)", fg: "var(--mw-on-magenta)" },
    success: { bg: "var(--mw-success)", fg: "var(--mw-on-success)" },
    warning: { bg: "var(--mw-warning)", fg: "var(--mw-on-warning)" },
    error: { bg: "var(--mw-destructive)", fg: "var(--mw-destructive-foreground)" },
    neutral: { bg: "var(--mw-muted)", fg: "var(--mw-foreground)" },
};
const SIZE_MAP = {
    sm: 30,
    md: 38,
    lg: 46,
};
export function DnaIcon({ treatment = "cel-ink", tone = "magenta", size = "md", label, className, children, }) {
    const palette = TONE_MAP[tone];
    const px = SIZE_MAP[size];
    const isFilled = treatment === "cel-ink" || treatment === "sticker";
    return (_jsx("span", { className: className ? `mw-ui-dna-icon ${className}` : "mw-ui-dna-icon", "data-treatment": treatment, "data-tone": tone, role: label ? "img" : undefined, "aria-label": label, style: {
            width: px,
            height: px,
            backgroundColor: isFilled ? palette.bg : undefined,
            color: isFilled ? palette.fg : palette.bg,
        }, children: children }));
}





