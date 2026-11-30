import { BUILTIN_SKINS, DEFAULT_SKIN_ID, type BuiltinSkinId, type SkinMetadata } from "./themes/index.js";
export type DesignTokenCategory = "color" | "typography" | "spacing" | "radius" | "shadow" | "motion" | "layer" | "effect";
export interface DesignTokenEntry {
    readonly name: string;
    readonly cssVariable: `--mw-${string}`;
    readonly value: string;
    readonly darkValue?: string;
    readonly category: DesignTokenCategory;
}
export interface W3cDesignTokenNode {
    readonly $value: string;
    readonly $type: string;
    readonly $description?: string;
}
export interface SkinModeTokens {
    readonly light: Readonly<Record<`--mw-${string}`, string>>;
    readonly dark: Readonly<Record<`--mw-${string}`, string>>;
}
export interface DesignTokenBundle {
    readonly schemaVersion: "moonwitness-design-tokens/v1";
    readonly defaultSkinId: BuiltinSkinId;
    readonly skins: readonly SkinMetadata[];
    readonly tokens: readonly DesignTokenEntry[];
    readonly skinTokens?: Readonly<Record<BuiltinSkinId, SkinModeTokens>>;
}
export interface TokenParityReport {
    readonly valid: boolean;
    readonly missingLightVariables: readonly string[];
    readonly missingDarkVariables: readonly string[];
    readonly hasExternalCdnFonts: boolean;
}
/** Canonical MoonWitness design tokens aligned with `tokens.css` plus ROCKSOUL crimson accents. */
export declare const CORE_DESIGN_TOKENS: readonly DesignTokenEntry[];
export { BUILTIN_SKINS, DEFAULT_SKIN_ID };
export type { BuiltinSkinId, SkinMetadata, } from "./themes/index.js";
export declare function resolveW3cType(entry: Pick<DesignTokenEntry, "name" | "value" | "category">): string;
export declare const TOKEN_BY_VAR: ReadonlyMap<string, DesignTokenEntry>;
