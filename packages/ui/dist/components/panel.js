"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { JaggedBorderSvg, PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx, } from "../pixelfx-registry.js";
const PANEL_SURFACE_BORDER_COLOR = {
    default: "var(--mw-cyan)",
    paper: "var(--mw-yellow)",
    ink: "var(--mw-magenta)",
};
export function Panel({ title, description, surface = "default", frame = "line", density = "comfortable", headingLevel = 3, actions, jagged = true, jaggedColor, fxAura = "auto", fxPalette, fxTrigger, className, children, onMouseEnter, onMouseLeave, ...props }) {
    const [hovered, setHovered] = useState(false);
    const autoFx = resolveComponentPixelFx("panel", surface === "ink" ? "ink" : frame);
    const resolvedEffectId = fxAura === false ? null : fxAura === "auto" ? autoFx.effectId : fxAura;
    const effectiveTrigger = fxTrigger ?? (surface === "ink" ? "always" : "hover");
    const resolvedBorderColor = jaggedColor ?? PANEL_SURFACE_BORDER_COLOR[surface];
    const fxActive = Boolean(resolvedEffectId && (effectiveTrigger === "always" || hovered));
    const Heading = `h${headingLevel}`;
    return (_jsxs("section", { className: className ? `mw-ui-panel ${className}` : "mw-ui-panel", "data-surface": surface, "data-frame": frame, "data-density": density, "data-jagged": jagged ? "true" : undefined, "data-pixelfx": resolvedEffectId ?? undefined, "data-pixelfx-ready": resolvedEffectId ? "true" : undefined, onMouseEnter: (event) => {
            if (resolvedEffectId && effectiveTrigger === "hover")
                setHovered(true);
            onMouseEnter?.(event);
        }, onMouseLeave: (event) => {
            if (resolvedEffectId && effectiveTrigger === "hover")
                setHovered(false);
            onMouseLeave?.(event);
        }, ...props, children: [jagged ? _jsx(JaggedBorderSvg, { color: resolvedBorderColor }) : null, resolvedEffectId ? (_jsx(PixelFxComponentLayer, { effectId: resolvedEffectId, paletteId: fxPalette ?? autoFx.paletteId, layer: autoFx.layer, loop: true, active: fxActive, speed: autoFx.speed, seed: autoFx.seed, lightK: autoFx.lightK, placement: "background" })) : null, title || description || actions ? (_jsxs("header", { className: "mw-ui-panel-header", children: [_jsxs("div", { children: [title ? _jsx(Heading, { className: "mw-ui-panel-title", children: title }) : null, description ? (_jsx("p", { className: "mw-ui-panel-description", children: description })) : null] }), actions ? _jsx("div", { children: actions }) : null] })) : null, children] }));
}





