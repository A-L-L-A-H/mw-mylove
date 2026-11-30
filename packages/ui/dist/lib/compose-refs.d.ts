import type { ForwardedRef, Ref } from "react";
type AnyRef<T> = Ref<T> | ForwardedRef<T> | undefined;
/** Assign a value to a callback, object, or forwarded ref. */
export declare function setRef<T>(ref: AnyRef<T>, value: T | null): void;
/** Combine an external ref with an internal or child ref without losing either. */
export declare function composeRefs<T>(...refs: AnyRef<T>[]): (value: T | null) => void;
export {};
