"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";
export function PaperNote({ accent = "yellow", fx = "auto", className, style, children, onMouseEnter, onMouseLeave, ...props }) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("panel", accent);
    const bg = accent === "magenta"
        ? "var(--mw-magenta)"
        : accent === "cyan"
            ? "var(--mw-cyan)"
            : accent === "paper"
                ? "var(--mw-paper-raised)"
                : "var(--mw-yellow)";
    const fg = accent === "paper"
        ? "var(--mw-ink)"
        : accent === "magenta"
            ? "var(--mw-on-magenta)"
            : "var(--mw-on-accent)";
    return (_jsxs("div", { className: className ? `mw-ui-paper-note ${className}` : "mw-ui-paper-note", "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: (e) => {
            setHovered(true);
            onMouseEnter?.(e);
        }, onMouseLeave: (e) => {
            setHovered(false);
            onMouseLeave?.(e);
        }, style: {
            position: "relative",
            overflow: "hidden",
            background: bg,
            color: fg,
            ...style,
        }, ...props, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsx("div", { style: { position: "relative", zIndex: 2 }, children: children })] }));
}





