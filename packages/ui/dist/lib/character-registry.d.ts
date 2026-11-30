export type CharacterFactionId = "signal-riot" | "neon-arcade" | "arcana-blade" | "mecha-orbit" | "toon-squad" | "eclipse-boss";
export type CharacterArchetype = "striker" | "vanguard" | "mage" | "support" | "trickster" | "boss";
export type CharacterElement = "solar" | "volt" | "cryo" | "pyro" | "void" | "ink" | "wind";
export type CharacterRarity = "rare" | "epic" | "legendary" | "mythic";
export type CharacterMood = "neutral" | "happy" | "surprised" | "determined" | "angry" | "ko";
export type CharacterHairStyle = "spiky" | "bob" | "twin-tails" | "swept" | "mohawk" | "hood" | "crest" | "pompadour" | "long-wave" | "horns";
export type CharacterEyeStyle = "sharp" | "bright" | "visor" | "cyclops" | "star" | "cat";
export type CharacterAccessory = "none" | "goggles" | "crown" | "halo" | "horns" | "scarf" | "headphones" | "antenna" | "eyepatch" | "mask";
export type CharacterColorToken = "yellow" | "magenta" | "cyan" | "violet" | "error" | "success" | "info" | "warning" | "ink" | "paper";
export interface CharacterStats {
    readonly hp: number;
    readonly mp: number;
    readonly atk: number;
    readonly def: number;
    readonly spd: number;
}
export interface CharacterUltimateSkill {
    readonly name: string;
    readonly jpCallout: string;
    readonly quote: string;
    readonly power: number;
}
export interface CharacterVisualTraits {
    readonly hairStyle: CharacterHairStyle;
    readonly eyeStyle: CharacterEyeStyle;
    readonly accessory: CharacterAccessory;
    readonly primaryTone: CharacterColorToken;
    readonly accentTone: CharacterColorToken;
    readonly hairTone: CharacterColorToken;
    readonly badgeMark: string;
}
export interface CharacterProfile {
    readonly id: string;
    readonly name: string;
    readonly codename: string;
    readonly title: string;
    readonly faction: CharacterFactionId;
    readonly archetype: CharacterArchetype;
    readonly element: CharacterElement;
    readonly rarity: CharacterRarity;
    readonly isBoss: boolean;
    readonly voicePitch: number;
    readonly defaultMood: CharacterMood;
    readonly stats: CharacterStats;
    readonly ultimate: CharacterUltimateSkill;
    readonly dialogueLines: readonly string[];
    readonly visual: CharacterVisualTraits;
}
export interface CharacterFactionMeta {
    readonly id: CharacterFactionId;
    readonly label: string;
    readonly tagline: string;
    readonly tone: CharacterColorToken;
}
export declare const CHARACTER_FACTIONS: readonly CharacterFactionMeta[];
export declare const CHARACTER_REGISTRY: readonly CharacterProfile[];
export type CharacterId = (typeof CHARACTER_REGISTRY)[number]["id"];
export type LoreGroupId = "moonwitness-xii" | "rocksoul-extended";
export type LoreDepictionPolicy = "anonymous-back-facing" | "identified-approved" | "silhouette-only" | "stylized-faceless";
export type LoreVisualRenderingMode = "faceless" | "stylized" | "faceless-stylized" | "silhouette";
export type LoreCanonStatus = "draft" | "review" | "approved" | "blocked";
export type RocksoulCapModeId = "green-mercy" | "black-resolve";
export interface RocksoulCapModeSpec {
    readonly id: RocksoulCapModeId;
    readonly label: string;
    readonly capColor: "green" | "black";
    readonly semanticTheme: string;
    readonly primaryTone: CharacterColorToken;
    readonly accentTone: CharacterColorToken;
    readonly paletteTokens: readonly string[];
    readonly visualCue: string;
}
export interface CanonGuardMetadata {
    readonly canonLevel: "lore";
    readonly autoMergeForbidden: true;
    readonly rules: readonly ("CAN-0004" | "CAN-0005" | "CAN-0011")[];
    readonly visualRenderingMode: LoreVisualRenderingMode;
    readonly facelessOrStylizedOnly: true;
    readonly photorealismForbidden: true;
    readonly realPersonLikenessForbidden: true;
    readonly sacredDepictionForbidden: true;
    readonly prohibitedVariants: readonly string[];
    readonly rationale: string;
}
export interface LoreFactionMeta {
    readonly id: LoreGroupId;
    readonly label: string;
    readonly tagline: string;
    readonly tone: CharacterColorToken;
    readonly canonLevel: "lore";
}
export interface LoreCharacterProfile extends CharacterProfile {
    readonly canonRecordId: string;
    readonly loreGroup: LoreGroupId;
    readonly displayName: string;
    readonly callsign: string;
    readonly aliases: readonly string[];
    readonly status: LoreCanonStatus;
    readonly canonLevel: "lore";
    readonly autoMergeForbidden: true;
    readonly depictionPolicy: LoreDepictionPolicy;
    readonly silhouette: string;
    readonly outfit: string;
    readonly paletteTokens: readonly string[];
    readonly prohibitedVariants: readonly string[];
    readonly summary: string;
    readonly canonGuard: CanonGuardMetadata;
    readonly capModes?: readonly RocksoulCapModeSpec[];
}
export declare const ROCKSOUL_CAP_MODES: readonly RocksoulCapModeSpec[];
export declare const ROCKSOUL_LORE_FACTIONS: readonly LoreFactionMeta[];
export declare const MOONWITNESS_XII_CAST_PROFILES: readonly LoreCharacterProfile[];
export declare const EXTENDED_LORE_CAST_PROFILES: readonly LoreCharacterProfile[];
export declare const ROCKSOUL_LORE_ROSTER: readonly LoreCharacterProfile[];
export type LoreCharacterId = (typeof ROCKSOUL_LORE_ROSTER)[number]["id"];
export declare const MOONWITNESS_XII_CAST_IDS: readonly string[];
export declare const EXTENDED_LORE_CAST_IDS: readonly string[];
export declare const ROCKSOUL_LORE_CAST_IDS: readonly string[];
export declare function getCharacterById(id?: string | null): CharacterProfile | undefined;
export declare function getLoreCharacterById(id?: string | null): LoreCharacterProfile | undefined;
export declare function getMoonWitnessXiiCast(): readonly LoreCharacterProfile[];
export declare function getExtendedLoreCast(): readonly LoreCharacterProfile[];
export declare function getRocksoulCapMode(modeId: RocksoulCapModeId): RocksoulCapModeSpec | undefined;
export interface LoreCharacterFilterQuery {
    readonly loreGroup?: LoreGroupId | "all";
    readonly archetype?: CharacterArchetype | "all";
    readonly element?: CharacterElement | "all";
    readonly rarity?: CharacterRarity | "all";
    readonly depictionPolicy?: LoreDepictionPolicy | "all";
    readonly query?: string;
}
export declare function filterLoreCharacters(filters?: LoreCharacterFilterQuery): readonly LoreCharacterProfile[];
export interface AliasAutoMergeAudit {
    readonly alias: string;
    readonly matchedCharacterIds: readonly string[];
    readonly autoMergeAllowed: false;
    readonly rule: "CAN-0004";
}
export declare function assertNoLoreAliasAutoMerge(alias: string): AliasAutoMergeAudit;
export interface LoreCanonValidationResult {
    readonly valid: boolean;
    readonly violations: readonly string[];
}
export declare function validateLoreCharacterCanonGuards(character: LoreCharacterProfile): LoreCanonValidationResult;
export declare function validateRocksoulLoreRoster(roster?: readonly LoreCharacterProfile[]): LoreCanonValidationResult;
export declare function getFactionById(id: CharacterFactionId): CharacterFactionMeta | undefined;
export interface CharacterFilterQuery {
    readonly faction?: CharacterFactionId | "all";
    readonly archetype?: CharacterArchetype | "all";
    readonly element?: CharacterElement | "all";
    readonly rarity?: CharacterRarity | "all";
    readonly bossOnly?: boolean;
    readonly playableOnly?: boolean;
    readonly query?: string;
}
export declare function filterCharacters(filters?: CharacterFilterQuery): readonly CharacterProfile[];
export declare function getPlayableCharacters(): readonly CharacterProfile[];
export declare function getBossCharacters(): readonly CharacterProfile[];
export declare function rollGachaCharacter(seed?: number): CharacterProfile;
