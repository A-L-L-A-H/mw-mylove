"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx, } from "../pixelfx-registry.js";
export function SectionRibbon({ title, number, accent = "magenta", surface = "paper", frame = "line", size = "md", treatment = "display", headingLevel = 3, action, fx = "auto", fxPalette, fxTrigger = "hover", className, onMouseEnter, onMouseLeave, ...props }) {
    const [hovered, setHovered] = useState(false);
    const autoFx = resolveComponentPixelFx("section-ribbon", accent);
    const resolvedEffectId = fx === false ? null : fx === "auto" ? autoFx.effectId : fx;
    const fxActive = Boolean(resolvedEffectId && (fxTrigger === "always" || hovered));
    const Heading = `h${headingLevel}`;
    return (_jsxs("div", { className: className ? `mw-ui-section-ribbon ${className}` : "mw-ui-section-ribbon", "data-accent": accent, "data-surface": surface, "data-frame": frame, "data-size": size, "data-treatment": treatment, "data-pixelfx": resolvedEffectId ?? undefined, "data-pixelfx-ready": resolvedEffectId ? "true" : undefined, onMouseEnter: (event) => {
            if (resolvedEffectId && fxTrigger === "hover")
                setHovered(true);
            onMouseEnter?.(event);
        }, onMouseLeave: (event) => {
            if (resolvedEffectId && fxTrigger === "hover")
                setHovered(false);
            onMouseLeave?.(event);
        }, ...props, children: [resolvedEffectId ? (_jsx(PixelFxComponentLayer, { effectId: resolvedEffectId, paletteId: fxPalette ?? autoFx.paletteId, layer: autoFx.layer, loop: true, active: fxActive, speed: autoFx.speed, seed: autoFx.seed, lightK: autoFx.lightK, placement: "background" })) : null, _jsxs("div", { style: { display: "flex", alignItems: "center", gap: "0.6rem" }, children: [number ? _jsx("span", { className: "mw-ui-section-ribbon-num", children: number }) : null, _jsx(Heading, { className: "mw-ui-section-ribbon-title", children: title })] }), action ? _jsx("div", { children: action }) : null] }));
}





