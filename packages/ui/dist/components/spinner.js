"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx, } from "../pixelfx-registry.js";
export function Spinner({ size = "md", label = "Loading", showLabel = false, fx = "auto", fxPalette, className, ...props }) {
    const autoFx = resolveComponentPixelFx("spinner", size);
    const resolvedEffectId = fx === false ? null : fx === "auto" ? autoFx.effectId : fx;
    return (_jsxs("span", { role: "status", "aria-label": showLabel ? undefined : label, className: className ? `mw-ui-spinner ${className}` : "mw-ui-spinner", "data-size": size, "data-pixelfx": resolvedEffectId ?? undefined, "data-pixelfx-ready": resolvedEffectId ? "true" : undefined, ...props, children: [_jsxs("span", { className: "mw-ui-spinner-ring-wrap", "aria-hidden": "true", children: [resolvedEffectId ? (_jsx(PixelFxComponentLayer, { effectId: resolvedEffectId, paletteId: fxPalette ?? autoFx.paletteId, layer: autoFx.layer, loop: true, active: true, speed: autoFx.speed, seed: autoFx.seed, lightK: autoFx.lightK, placement: "compact", width: 48, height: 48 })) : null, _jsx("span", { className: "mw-ui-spinner-ring" })] }), showLabel ? _jsx("span", { children: label }) : _jsx("span", { className: "sr-only", children: label })] }));
}





