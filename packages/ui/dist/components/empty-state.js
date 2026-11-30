"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";
export function EmptyState({ title, description, icon, action, fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("empty-state");
    return (_jsxs("div", { className: `mw-ui-empty-state ${className}`.trim(), "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("div", { className: "mw-ui-empty-state-inner", children: [icon ? (_jsx("div", { "aria-hidden": "true", className: "mw-ui-empty-state-icon", children: icon })) : null, _jsx("h4", { className: "mw-ui-empty-state-title", children: title }), description ? (_jsx("p", { className: "mw-ui-empty-state-description", children: description })) : null, action ? _jsx("div", { className: "mw-ui-empty-state-action", children: action }) : null] })] }));
}





