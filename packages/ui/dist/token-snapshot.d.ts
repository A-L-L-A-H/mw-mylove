export type TokenCategory = "colors" | "spacing" | "typography";
export type TokenExportFormat = "css" | "json" | "tailwind";
export interface ActiveDesignTokenSnapshot {
    readonly meta: {
        readonly theme: string;
        readonly skin: string;
        readonly density: string;
    };
    readonly colors: Readonly<Record<string, string>>;
    readonly spacing: Readonly<Record<string, string>>;
    readonly typography: Readonly<Record<string, string>>;
}
export declare const COLOR_TOKENS: readonly string[];
export declare const SPACING_TOKENS: readonly string[];
export declare const TYPOGRAPHY_TOKENS: readonly string[];
export declare function collectActiveDesignTokens(root?: HTMLElement | null): ActiveDesignTokenSnapshot;
export declare function formatTokensAsCss(snapshot: ActiveDesignTokenSnapshot, categories?: readonly TokenCategory[]): string;
export declare function formatTokensAsJson(snapshot: ActiveDesignTokenSnapshot, categories?: readonly TokenCategory[]): string;
export declare function formatTokensAsTailwindTheme(snapshot: ActiveDesignTokenSnapshot, categories?: readonly TokenCategory[]): string;
export declare function buildTokenExportFilename(snapshot: ActiveDesignTokenSnapshot, format: TokenExportFormat): string;
export declare function downloadTokenFile(content: string, filename: string, mimeType: string): void;
