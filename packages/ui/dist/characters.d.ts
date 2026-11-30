export type CharacterElement = "solar" | "volt" | "cryo" | "pyro" | "void" | "ink" | "wind";
export type CharacterRarity = "rare" | "epic" | "legendary" | "mythic";
export type CharacterFactionId = "signal-riot" | "moonwitness-xii" | "rocksoul-echo" | "archive-watch" | "cyber-strays" | "void-syndicate";
export interface CharacterFaction {
    readonly id: CharacterFactionId;
    readonly label: string;
    readonly motto: string;
    readonly accent: string;
}
export interface CharacterStats {
    readonly hp: number;
    readonly atk: number;
    readonly def: number;
    readonly spd: number;
}
export interface CharacterUltimate {
    readonly name: string;
    readonly jpCallout: string;
    readonly quote: string;
}
export interface CharacterPalette {
    readonly primary: string;
    readonly secondary: string;
    readonly accent: string;
    readonly hair: string;
    readonly skin: string;
}
export interface CharacterProfile {
    readonly id: string;
    readonly codename: string;
    readonly name: string;
    readonly title: string;
    readonly faction: CharacterFactionId;
    readonly group: "signal-riot" | "moonwitness-xii" | "extended-lore";
    readonly archetype: string;
    readonly element: CharacterElement;
    readonly rarity: CharacterRarity;
    readonly isBoss?: boolean;
    readonly voicePitch: number;
    readonly stats: CharacterStats;
    readonly ultimate: CharacterUltimate;
    readonly palette: CharacterPalette;
}
export declare const CHARACTER_FACTIONS: readonly CharacterFaction[];
export declare const CHARACTER_REGISTRY: readonly CharacterProfile[];
export declare function getCharacterById(id: string | undefined | null): CharacterProfile | undefined;
export declare function getMoonWitnessXiiCast(): readonly CharacterProfile[];
export declare function getExtendedLoreCast(): readonly CharacterProfile[];
export declare function filterCharacters(filters: {
    faction?: CharacterFactionId;
    element?: CharacterElement;
    rarity?: CharacterRarity;
    query?: string;
}): readonly CharacterProfile[];
export declare function rollGachaCharacter(seed?: number): CharacterProfile;
