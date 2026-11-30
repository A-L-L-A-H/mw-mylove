import { type CharacterMood } from "../lib/character-registry.js";
import type { LipSyncPhoneme } from "../motion/index.js";
export interface AnimeCharacterSvgProps {
    readonly characterId?: string;
    readonly mood: CharacterMood;
    readonly phoneme: LipSyncPhoneme;
}
export declare function AnimeCharacterSvg({ characterId, mood, phoneme, }: AnimeCharacterSvgProps): import("react").JSX.Element;
