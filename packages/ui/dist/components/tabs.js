"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Tabs as RadixTabs } from "radix-ui";
import { PixelFxComponentLayer, usePixelFxBurst } from "../pixelfx.js";
import { resolveComponentPixelFx, } from "../pixelfx-registry.js";
export function Tabs({ className, ...props }) {
    return (_jsx(RadixTabs.Root, { className: className ? `mw-ui-tabs ${className}` : "mw-ui-tabs", ...props }));
}
export function TabsList({ className, ...props }) {
    return (_jsx(RadixTabs.List, { className: className ? `mw-ui-tabs-list ${className}` : "mw-ui-tabs-list", ...props }));
}
export function TabsTrigger({ fx = "auto", fxPalette, className, children, onClick, ...props }) {
    const burst = usePixelFxBurst();
    const autoFx = resolveComponentPixelFx("tabs");
    const resolvedEffectId = fx === false ? null : fx === "auto" ? autoFx.effectId : fx;
    return (_jsxs(RadixTabs.Trigger, { className: className ? `mw-ui-tabs-trigger ${className}` : "mw-ui-tabs-trigger", "data-pixelfx": resolvedEffectId ?? undefined, "data-pixelfx-ready": resolvedEffectId ? "true" : undefined, onClick: (event) => {
            if (resolvedEffectId)
                burst.trigger();
            onClick?.(event);
        }, ...props, children: [children, resolvedEffectId ? (_jsx(PixelFxComponentLayer, { effectId: resolvedEffectId, paletteId: fxPalette ?? autoFx.paletteId, layer: autoFx.layer, loop: false, active: burst.active, speed: autoFx.speed, seed: autoFx.seed + burst.triggerKey, lightK: autoFx.lightK, triggerKey: burst.triggerKey, placement: "burst", width: 72, height: 48, onComplete: burst.handleComplete })) : null] }));
}
export function TabsContent({ className, ...props }) {
    return (_jsx(RadixTabs.Content, { className: className ? `mw-ui-tabs-content ${className}` : "mw-ui-tabs-content", ...props }));
}





