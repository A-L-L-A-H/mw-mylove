"use client";
/**
 * Centralized class name merger used across all @moonwitness/ui primitives.
 */
export function cn(...parts) {
    const out = [];
    for (const part of parts) {
        if (part) {
            const trimmed = part.trim();
            if (trimmed)
                out.push(trimmed);
        }
    }
    return out.join(" ");
}
/**
 * Single centralized clipboard writer with safe DOM fallback for embedded iframes.
 */
export async function copyToClipboard(text) {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        }
        catch {
            // Fall through to execCommand fallback below.
        }
    }
    if (typeof document === "undefined")
        return false;
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
        ok = document.execCommand("copy");
    }
    catch {
        ok = false;
    }
    finally {
        document.body.removeChild(textarea);
    }
    return ok;
}





