"use client";
export function getActiveSceneHarness() {
    if (typeof window === "undefined")
        return undefined;
    const w = window;
    return w.__MW_SCENE_HARNESS__;
}





