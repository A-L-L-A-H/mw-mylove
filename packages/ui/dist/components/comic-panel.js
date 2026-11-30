"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";
export function ComicPanel({ panelNumber, kicker, title, surface = "paper", accent = "magenta", actions, children, fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("panel", surface === "ink" ? "ink" : accent);
    const accentColor = accent === "cyan"
        ? "var(--mw-cyan)"
        : accent === "yellow"
            ? "var(--mw-yellow)"
            : "var(--mw-magenta)";
    const bg = surface === "ink"
        ? "var(--mw-night)"
        : surface === "paper"
            ? "var(--mw-paper)"
            : "var(--mw-surface)";
    const fg = surface === "ink" ? "var(--mw-moon)" : "var(--mw-ink)";
    return (_jsxs("section", { className: `mw-ui-comic-panel ${className}`.trim(), "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            overflow: "hidden",
            display: "grid",
            gap: "0.85rem",
            padding: "1.1rem",
            border: "2.5px solid var(--mw-border-strong)",
            background: bg,
            color: fg,
            boxShadow: `5px 5px 0 0 ${accentColor}`,
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("header", { style: {
                    position: "relative",
                    zIndex: 2,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.65rem",
                    borderBottom: "1.5px solid currentColor",
                    paddingBottom: "0.55rem",
                }, children: [_jsxs("div", { style: { display: "flex", alignItems: "center", gap: "0.6rem" }, children: [panelNumber ? (_jsx("span", { style: {
                                    padding: "0.15rem 0.45rem",
                                    background: accentColor,
                                    color: accent === "magenta"
                                        ? "var(--mw-on-magenta)"
                                        : "var(--mw-on-accent)",
                                    fontFamily: "var(--mw-font-mono)",
                                    fontWeight: 700,
                                    fontSize: "0.75rem",
                                }, children: panelNumber })) : null, _jsxs("div", { children: [kicker ? (_jsx("div", { style: {
                                            fontSize: "0.7rem",
                                            letterSpacing: "0.1em",
                                            fontWeight: 700,
                                            opacity: 0.78,
                                        }, children: kicker })) : null, title ? (_jsx("h4", { style: {
                                            margin: 0,
                                            fontFamily: "var(--mw-font-display)",
                                            fontSize: "1.2rem",
                                            letterSpacing: "0.03em",
                                        }, children: title })) : null] })] }), actions] }), _jsx("div", { style: { position: "relative", zIndex: 2 }, children: children })] }));
}
export const MangaFrame = ComicPanel;





