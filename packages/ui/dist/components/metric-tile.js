"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";
export function MetricTile({ label, value, detail, accent = "default", surface = "paper", frame = "line", icon, fx = "auto", size = "default", className, style, onMouseEnter, onMouseLeave, ...props }) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("metric-tile", accent);
    const accentColor = accent === "magenta"
        ? "var(--mw-magenta)"
        : accent === "cyan"
            ? "var(--mw-cyan)"
            : accent === "yellow"
                ? "var(--mw-yellow)"
                : accent === "violet"
                    ? "var(--mw-violet)"
                    : "var(--mw-border-strong)";
    return (_jsxs("div", { className: className ? `mw-ui-metric-tile ${className}` : "mw-ui-metric-tile", "data-surface": surface, "data-frame": frame, "data-size": size, "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: (e) => {
            setHovered(true);
            onMouseEnter?.(e);
        }, onMouseLeave: (e) => {
            setHovered(false);
            onMouseLeave?.(e);
        }, style: {
            borderTopWidth: "4px",
            borderTopColor: accentColor,
            ...style,
        }, ...props, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("div", { className: "mw-ui-metric-tile-top", children: [_jsx("span", { children: label }), icon ? _jsx("span", { "aria-hidden": "true", children: icon }) : null] }), _jsx("strong", { className: "mw-ui-metric-tile-value", children: value }), detail ? _jsx("span", { className: "mw-ui-metric-tile-detail", children: detail }) : null] }));
}





