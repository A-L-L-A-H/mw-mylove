"use client";
// mw-ww ("Walter White") expressions — calm, polite, absurdly serious about sweeping.
export const WALTER_EXPRESSIONS = [
    "calm",
    "sweeping",
    "gloating",
    "victorious",
];
export const KURO_EXPRESSIONS = [
    "happy",
    "excited",
    "laughing",
    "angry",
    "confused",
    "thinking",
    "surprised",
    "sad",
    "crying",
    "sleepy",
    "curious",
    "celebrating",
    "embarrassed",
    "determined",
    "victory",
    "disappointed",
];
export const KURO_POSES = [
    "standing",
    "sitting",
    "walking",
    "running",
    "jumping",
    "waving",
    "pointing",
    "reading",
    "gaming",
    "working",
    "holding-objects",
    "celebrating",
];
export const STATE_ILLUSTRATIONS = [
    "empty-dashboard",
    "no-search-results",
    "no-notifications",
    "empty-collection",
    "no-favorites",
    "no-messages",
    "no-activity",
    "first-time",
    "loading",
    "success",
    "error",
    "offline",
    "network-disconnected",
    "maintenance",
    "access-denied",
    "not-found",
    "unexpected-failure",
    "welcome",
    "onboarding",
    "discover",
    "explore",
    "profile",
    "achievement",
    "completion",
    "celebration",
];
export const STICKER_ASSETS = [
    "speech-bubble-shout",
    "speech-bubble-thought",
    "comic-boom",
    "lightning-bolt",
    "riot-star",
    "street-flame",
    "pixel-heart",
    "hand-arrow",
    "paint-splash",
    "motion-burst",
    "torn-tape-x",
    "graffiti-crown",
];
export const GAME_ASSETS = [
    "avatar-kuro",
    "avatar-vesper",
    "avatar-frame-riot",
    "badge-signal-scout",
    "badge-archive-keeper",
    "badge-story-architect",
    "badge-zero-drift",
    "rank-rookie",
    "rank-vanguard",
    "rank-legend",
    "quest-banner",
    "reward-crate",
    "level-up-burst",
];
export const BACKGROUND_ASSETS = [
    "riot-street-alley",
    "riot-arcade-workbench",
    "halftone-paper-light",
    "halftone-ink-dark",
];
export const KURO_CLIP_IDS = [
    "idle",
    "blink",
    "wave",
    "celebrate",
    "think",
    "loading",
    "success",
    "error",
];
export const RIOT_ALLEY_SCENE_PATH = "scenes/riot-alley-scene.json";
export const MOON_CITY_SCENE_PATH = "scenes/moon-city-scene.json";
export const SCENE_PATHS = {
    "riot-alley": RIOT_ALLEY_SCENE_PATH,
    "moon-city": MOON_CITY_SCENE_PATH,
};
export const EDITORIAL_ILLUSTRATIONS = [
    "auth-login-desktop",
    "auth-login-mobile",
    "board-masthead",
    "editorial-archive",
    "editorial-knowledge",
    "editorial-people",
    "editorial-rain",
    "editorial-signal",
    "editorial-stories",
    "home-hero-desktop",
    "home-hero-mobile",
    "moon-city-orbit",
    "story-workbench-masthead",
];
export const LEGACY_STATE_ILLUSTRATIONS = [
    "access-denied",
    "empty",
    "no-activity",
    "no-results",
    "not-found",
    "offline",
    "onboarding",
    "orbit-pattern",
];
export const MATERIAL_ASSETS = [
    "brush-strip-long",
    "brush-strip-short",
    "doodle-arrow",
    "doodle-bolt",
    "doodle-crown",
    "doodle-smiley",
    "doodle-star",
    "folded-corner",
    "ink-splatter-md",
    "ink-splatter-sm",
    "motif-cross-out",
    "motif-eye-target",
    "motif-globe-grid",
    "motif-moon-phases",
    "motif-orbit",
    "motif-underline",
    "paper-note",
    "scuffed-border",
    "stamp-outline",
    "tape-strip",
    "tile-halftone",
    "tile-scratch",
    "tile-speckle",
    "torn-corner-bl",
    "torn-corner-br",
    "torn-corner-tl",
    "torn-corner-tr",
    "torn-edge-bottom",
    "torn-edge-left",
    "torn-edge-right",
    "torn-edge-top",
];
export const SOUND_ASSETS = [
    "ambience-archive-quiet",
    "ambience-moon-city-night",
    "ambience-street-rain",
    "ambience-underground-hum",
    "ui-alert",
    "ui-signal",
    "ui-success",
];
export const CREW_CLIP_IDS = ["idle", "walk", "turn", "hair-move"];
const RIOT_DIR = "illustrations/riot-universe";
const WORDS = (slug) => slug.replaceAll("-", " ");
const buildImage = (path, alt, basePath = "", fallbackPath = path) => {
    const src = resolveUniverseAsset(path, basePath);
    return {
        path,
        fallbackPath,
        src,
        fallbackSrc: fallbackPath === path
            ? src
            : resolveUniverseAsset(fallbackPath, basePath),
        alt,
    };
};
/** Resolve a canonical asset path against an optional app basePath (defaults to root '/'). */
export function resolveUniverseAsset(path, basePath = "") {
    if (/^(?:https?:|data:|blob:)/iu.test(path))
        return path;
    let start = 0;
    while (start < path.length && path.charCodeAt(start) === 47)
        start++;
    const clean = start > 0 ? path.slice(start) : path;
    if (!basePath)
        return `/${clean}`;
    let end = basePath.length;
    while (end > 0 && basePath.charCodeAt(end - 1) === 47)
        end--;
    return `${end < basePath.length ? basePath.slice(0, end) : basePath}/${clean}`;
}
/** Resolve a character portrait asset (.webp primary with .png fallback). */
export function getCharacterPortrait(characterId, expression = "determined", opts = {}) {
    if (characterId === "walter-white") {
        const walterExpression = WALTER_EXPRESSIONS.includes(expression)
            ? expression
            : "calm";
        const stem = `${RIOT_DIR}/characters/walter-white-expression-${walterExpression}`;
        const fallback = `${stem}.png`;
        return buildImage(opts.format === "png" ? fallback : `${stem}.webp`, `Walter White (${WORDS(walterExpression)})`, opts.basePath, fallback);
    }
    const isVesper = characterId === "vesper-ink";
    const stem = `${RIOT_DIR}/characters/${isVesper ? "vesper-ink-portrait" : `kuro-signal-expression-${expression}`}`;
    const fallback = `${stem}.png`;
    return buildImage(opts.format === "png" ? fallback : `${stem}.webp`, isVesper
        ? "Vesper Ink character portrait"
        : `Kuro Signal (${WORDS(expression)})`, opts.basePath, fallback);
}
/** Resolve a character full-body pose asset (.webp primary with .png fallback). */
export function getCharacterPose(characterId, pose = "standing", opts = {}) {
    if (characterId === "vesper-ink")
        return getCharacterPortrait("vesper-ink", "determined", opts);
    if (characterId === "walter-white")
        return getCharacterPortrait("walter-white", "sweeping", opts);
    const stem = `${RIOT_DIR}/characters/kuro-signal-pose-${pose}`;
    const fallback = `${stem}.png`;
    return buildImage(opts.format === "png" ? fallback : `${stem}.webp`, `Kuro Signal ${WORDS(pose)} pose`, opts.basePath, fallback);
}
/** Resolve a state illustration asset (.webp). */
export function getStateIllustration(state, opts = {}) {
    return buildImage(`${RIOT_DIR}/states/state-${state}.webp`, `${WORDS(state)} state illustration`, opts.basePath);
}
/** Resolve a sticker asset (.png). */
export function getStickerAsset(sticker, opts = {}) {
    return buildImage(`${RIOT_DIR}/stickers/sticker-${sticker}.png`, `${WORDS(sticker)} sticker`, opts.basePath);
}
/** Resolve a game badge, rank, avatar, or reward asset (.png). */
export function getBadgeAsset(badge, opts = {}) {
    return buildImage(`${RIOT_DIR}/game/${badge}.png`, `${WORDS(badge)} badge`, opts.basePath);
}
/** Resolve a background texture or scene backdrop asset (.webp). */
export function getBackgroundAsset(bg, opts = {}) {
    return buildImage(`${RIOT_DIR}/backgrounds/bg-${bg}.webp`, `${WORDS(bg)} background`, opts.basePath);
}
/** Resolve a canonical MoonWitness brand mark (.svg). */
export function getBrandMarkAsset(variant = "lockup", tone = "dark", opts = {}) {
    const path = `brand/moonwitness-${variant}-${tone}.svg`;
    const alt = variant === "symbol" ? "MoonWitness crown symbol" : "MoonWitness";
    return buildImage(path, alt, opts.basePath);
}
/** Resolve an editorial masthead, hero, or storytelling illustration (.webp). */
export function getEditorialIllustration(slug, opts = {}) {
    return buildImage(`illustrations/${slug}.webp`, `${WORDS(slug)} illustration`, opts.basePath);
}
/** Resolve a dark/light monochrome vector state illustration (.svg). */
export function getLegacyStateIllustration(slug, tone = "dark", opts = {}) {
    return buildImage(`illustrations/${slug}-${tone}.svg`, `${WORDS(slug)} (${tone}) illustration`, opts.basePath);
}
/** Resolve a MoonWitness surface material, torn edge, doodle, or halftone tile (.svg). */
export function getMaterialAsset(material, opts = {}) {
    return buildImage(`materials/${material}.svg`, `${WORDS(material)} material`, opts.basePath);
}
/** Resolve a MoonWitness UI sound cue or ambient audio loop (.wav). */
export function getSoundAsset(sound, opts = {}) {
    const path = `sounds/${sound}.wav`;
    return {
        path,
        src: resolveUniverseAsset(path, opts.basePath),
        label: `${WORDS(sound)} audio`,
        format: "wav",
    };
}
/** Resolve a 4-frame sprite clip descriptor compatible with SpritePlayer. */
export function getCharacterClip(clipId, opts = {}) {
    const id = `kuro-signal-${clipId}`;
    const framePaths = ["01", "02", "03", "04"].map((f) => `animation/${id}/${id}-frame-${f}.png`);
    const frames = framePaths.map((p) => resolveUniverseAsset(p, opts.basePath));
    return {
        id,
        characterId: "kuro-signal",
        clipId,
        framePaths,
        frames,
        fallbackPath: framePaths[0],
        fallbackAsset: frames[0],
        fps: opts.fps ?? 8,
        durationMs: opts.durationMs,
        loop: opts.loop ?? true,
        pingPong: opts.pingPong ?? true,
        width: opts.width ?? 512,
        height: opts.height ?? 512,
    };
}
/** Resolve a 4-frame vector animation clip for Crew 01 compatible with SpritePlayer. */
export function getCrewClip(clipId, opts = {}) {
    const dir = clipId === "hair-move" ? "crew-01-hair" : `crew-01-${clipId}`;
    const stem = `crew-01-${clipId}`;
    const framePaths = ["01", "02", "03", "04"].map((f) => `animation/${dir}/${stem}-frame-${f}.svg`);
    const frames = framePaths.map((p) => resolveUniverseAsset(p, opts.basePath));
    return {
        id: stem,
        characterId: "crew-01",
        clipId,
        framePaths,
        frames,
        fallbackPath: framePaths[0],
        fallbackAsset: frames[0],
        fps: opts.fps ?? 6,
        durationMs: opts.durationMs,
        loop: opts.loop ?? true,
        pingPong: opts.pingPong ?? true,
        width: opts.width ?? 256,
        height: opts.height ?? 384,
    };
}





