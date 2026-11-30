/**
 * Validates a caller-supplied URL before binding it to an anchor `href`.
 * Blocks executable schemes such as `javascript:`, `data:`, and `vbscript:`
 * while preserving relative paths, fragment links, and standard web protocols.
 */
export declare function sanitizeUrl(url: string | undefined | null): string | undefined;
