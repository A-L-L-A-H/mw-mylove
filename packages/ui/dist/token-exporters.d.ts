import { type BuiltinSkinId, type DesignTokenBundle, type DesignTokenEntry, type TokenParityReport, type W3cDesignTokenNode } from "./token-seeds.js";
export { BUILTIN_SKIN_TOKENS } from "./skin-tokens.js";
export { BUILTIN_SKINS, DEFAULT_SKIN_ID, } from "./token-seeds.js";
export type { BuiltinSkinId, DesignTokenBundle, DesignTokenCategory, DesignTokenEntry, SkinMetadata, SkinModeTokens, TokenParityReport, W3cDesignTokenNode, } from "./token-seeds.js";
/** Extract `--mw-*` custom property declarations from all matching top-level CSS rule blocks. */
export declare function parseTokensFromCss(sanitizedSource: string, selector?: string): Record<string, string>;
/** Export the complete MoonWitness design token bundle covering all 8 built-in skins. */
export declare function exportDesignTokenBundle(tokens?: readonly DesignTokenEntry[]): DesignTokenBundle;
/** Export tokens grouped by category in W3C DTCG format (`$value`, `$type`, `$description`). */
export declare function exportTokensToW3cJson(tokens?: readonly DesignTokenEntry[]): Record<string, Record<string, W3cDesignTokenNode>>;
/** Export per-skin overrides for all 8 built-in skins in W3C DTCG format. */
export declare function exportSkinTokensToW3cJson(): Record<BuiltinSkinId, Record<string, W3cDesignTokenNode>>;
/** Emit deterministic `:root` and `.dark` CSS custom property declarations. */
export declare function exportTokensToCssVariables(tokens?: readonly DesignTokenEntry[]): string;
/** Emit `[data-skin]` and `[data-skin].dark` CSS override blocks for all built-in skins. */
export declare function exportSkinsToCssVariables(): string;
/** Emit Tailwind theme extension maps referencing `--mw-*` custom properties. */
export declare function exportTailwindThemeExtend(tokens?: readonly DesignTokenEntry[]): {
    colors: Record<string, string>;
    spacing: Record<string, string>;
    borderRadius: Record<string, string>;
};
/** Return true if a stylesheet references an external font CDN URL. */
export declare function hasExternalCdnFontImport(sanitizedSource: string): boolean;
/** Return a `var(--mw-...)` CSS custom property reference for a token name. */
export declare function getCssVariableRef(tokenName: string): string;
/** Verify `:root` and `.dark` token parity and absence of external CDN font imports. */
export declare function verifyTokenParity(sanitizedSource: string, tokens?: readonly DesignTokenEntry[]): TokenParityReport;
