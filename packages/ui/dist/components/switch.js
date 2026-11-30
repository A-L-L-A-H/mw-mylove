"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Switch as RadixSwitch } from "radix-ui";
import { PixelFxComponentLayer, usePixelFxBurst } from "../pixelfx.js";
import { resolveComponentPixelFx, } from "../pixelfx-registry.js";
export function Switch({ size = "default", fx = "auto", fxPalette, onCheckedChange, className, ...props }) {
    const burst = usePixelFxBurst();
    const autoFx = resolveComponentPixelFx("switch", size);
    const resolvedEffectId = fx === false ? null : fx === "auto" ? autoFx.effectId : fx;
    return (_jsxs(RadixSwitch.Root, { className: className ? `mw-ui-switch ${className}` : "mw-ui-switch", "data-size": size, "data-pixelfx": resolvedEffectId ?? undefined, "data-pixelfx-ready": resolvedEffectId ? "true" : undefined, onCheckedChange: (next) => {
            if (resolvedEffectId)
                burst.trigger();
            onCheckedChange?.(next);
        }, ...props, children: [_jsx(RadixSwitch.Thumb, { className: "mw-ui-switch-thumb" }), resolvedEffectId ? (_jsx(PixelFxComponentLayer, { effectId: resolvedEffectId, paletteId: fxPalette ?? autoFx.paletteId, layer: autoFx.layer, loop: false, active: burst.active, speed: autoFx.speed, seed: autoFx.seed + burst.triggerKey, lightK: autoFx.lightK, triggerKey: burst.triggerKey, placement: "burst", width: 64, height: 64, onComplete: burst.handleComplete })) : null] }));
}





