/**
 * Keeps keyboard focus inside a custom modal surface and restores it on close.
 * Only the top modal handles keyboard dismissal; body scroll locks are shared.
 * Prefer the shared Dialog/Sheet primitives when a full overlay is not needed.
 */
export declare function useModalFocus<T extends HTMLElement = HTMLDivElement>(onDismiss?: () => void): (node: T | null) => void;
