export type MwSize = "xs" | "sm" | "md" | "lg";
export type MwAccent = "default" | "magenta" | "cyan" | "yellow" | "violet";
export type MwSurface = "default" | "paper" | "ink";
export type MwSemanticTone = "default" | "primary" | "info" | "success" | "warning" | "destructive";
/**
 * Centralized class name merger used across all @moonwitness/ui primitives.
 */
export declare function cn(...parts: ReadonlyArray<string | false | null | undefined>): string;
/**
 * Single centralized clipboard writer with safe DOM fallback for embedded iframes.
 */
export declare function copyToClipboard(text: string): Promise<boolean>;
