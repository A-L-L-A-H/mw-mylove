"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import { PixelFxCanvas } from "../pixelfx.js";
import { resolveSceneTransitionFx, } from "../pixelfx-registry.js";
export function ComicSceneTransition({ variant, active, durationMs = 360, paletteId, reducedMotion = false, onComplete, style, className = "", children, }) {
    const triggerCountRef = useRef(0);
    if (active) {
        triggerCountRef.current += 1;
    }
    const resolved = resolveSceneTransitionFx(variant);
    useEffect(() => {
        if (!active)
            return;
        if (reducedMotion) {
            onComplete?.();
            return;
        }
        const timer = window.setTimeout(() => {
            onComplete?.();
        }, durationMs);
        return () => window.clearTimeout(timer);
    }, [active, durationMs, reducedMotion, onComplete]);
    return (_jsxs("div", { className: `mw-ui-scene-transition ${className}`.trim(), "data-variant": variant, "data-active": active ? "true" : "false", "data-reduced-motion": reducedMotion ? "true" : "false", "data-pixelfx": resolved.effectId, style: style, children: [_jsx("div", { className: "mw-ui-scene-transition-content", style: {
                    transition: reducedMotion
                        ? "none"
                        : `transform ${durationMs}ms var(--mw-motion-ease), opacity ${durationMs}ms var(--mw-motion-ease)`,
                    transform: active && !reducedMotion
                        ? variant === "cut-impact"
                            ? "scale(1.06)"
                            : "translateX(8px)"
                        : "none",
                    opacity: active && !reducedMotion && variant === "soft" ? 0.55 : 1,
                }, children: children }), active && !reducedMotion ? (_jsx("div", { className: "mw-ui-scene-transition-fx", "aria-hidden": "true", children: _jsx(PixelFxCanvas, { effectId: resolved.effectId, paletteId: paletteId ?? resolved.paletteId, layer: "all", loop: false, active: active, reducedMotion: reducedMotion, speed: resolved.speed, seed: triggerCountRef.current + 1, triggerKey: triggerCountRef.current, lightK: resolved.lightK, className: "mw-ui-scene-transition-fx-canvas" }) })) : null] }));
}





