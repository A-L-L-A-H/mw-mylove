"use client";
/** Join conditional class names without introducing a styling runtime. */
export function cn(...values) {
    return values.filter(Boolean).join(" ");
}





