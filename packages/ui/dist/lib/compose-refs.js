"use client";
/** Assign a value to a callback, object, or forwarded ref. */
export function setRef(ref, value) {
    if (typeof ref === "function")
        ref(value);
    else if (ref)
        ref.current = value;
}
/** Combine an external ref with an internal or child ref without losing either. */
export function composeRefs(...refs) {
    return (value) => {
        for (const ref of refs)
            setRef(ref, value);
    };
}





