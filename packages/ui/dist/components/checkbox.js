"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from "react";
import { PixelFxComponentLayer, usePixelFxBurst } from "../pixelfx.js";
import { resolveComponentPixelFx, } from "../pixelfx-registry.js";
export const Checkbox = forwardRef(function Checkbox({ fx = "auto", fxPalette, className, onChange, ...props }, ref) {
    const burst = usePixelFxBurst();
    const autoFx = resolveComponentPixelFx("checkbox");
    const resolvedEffectId = fx === false ? null : fx === "auto" ? autoFx.effectId : fx;
    return (_jsxs("span", { className: "mw-ui-checkbox-wrap", "data-pixelfx": resolvedEffectId ?? undefined, "data-pixelfx-ready": resolvedEffectId ? "true" : undefined, children: [_jsx("input", { ref: ref, type: "checkbox", className: className ? `mw-ui-checkbox ${className}` : "mw-ui-checkbox", onChange: (event) => {
                    if (resolvedEffectId)
                        burst.trigger();
                    onChange?.(event);
                }, ...props }), resolvedEffectId ? (_jsx(PixelFxComponentLayer, { effectId: resolvedEffectId, paletteId: fxPalette ?? autoFx.paletteId, layer: autoFx.layer, loop: false, active: burst.active, speed: autoFx.speed, seed: autoFx.seed + burst.triggerKey, lightK: autoFx.lightK, triggerKey: burst.triggerKey, placement: "burst", width: 56, height: 56, onComplete: burst.handleComplete })) : null] }));
});





