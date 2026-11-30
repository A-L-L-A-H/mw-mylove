"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { JaggedBorderSvg, PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx, } from "../pixelfx-registry.js";
const ALERT_VARIANT_BORDER_COLOR = {
    default: "var(--mw-yellow)",
    info: "var(--mw-cyan)",
    success: "var(--mw-success)",
    warning: "var(--mw-warning)",
    destructive: "var(--mw-destructive)",
};
export function Alert({ variant = "default", jagged = true, fx = "auto", fxPalette, fxTrigger = "always", onDismiss, className, children, onMouseEnter, onMouseLeave, ...props }) {
    const [hovered, setHovered] = useState(false);
    const autoFx = resolveComponentPixelFx("alert", variant);
    const resolvedEffectId = fx === false ? null : fx === "auto" ? autoFx.effectId : fx;
    const fxActive = Boolean(resolvedEffectId && (fxTrigger === "always" || hovered));
    return (_jsxs("div", { role: variant === "destructive" ? "alert" : "status", className: className ? `mw-ui-alert ${className}` : "mw-ui-alert", "data-variant": variant, "data-jagged": jagged ? "true" : undefined, "data-pixelfx": resolvedEffectId ?? undefined, "data-pixelfx-ready": resolvedEffectId ? "true" : undefined, onMouseEnter: (event) => {
            if (resolvedEffectId && fxTrigger === "hover")
                setHovered(true);
            onMouseEnter?.(event);
        }, onMouseLeave: (event) => {
            if (resolvedEffectId && fxTrigger === "hover")
                setHovered(false);
            onMouseLeave?.(event);
        }, ...props, children: [jagged ? (_jsx(JaggedBorderSvg, { color: ALERT_VARIANT_BORDER_COLOR[variant] })) : null, resolvedEffectId ? (_jsx(PixelFxComponentLayer, { effectId: resolvedEffectId, paletteId: fxPalette ?? autoFx.paletteId, layer: autoFx.layer, loop: true, active: fxActive, speed: autoFx.speed, seed: autoFx.seed, lightK: autoFx.lightK, placement: "background" })) : null, children, onDismiss ? (_jsx("button", { type: "button", className: "mw-ui-alert-dismiss", onClick: onDismiss, "aria-label": "Dismiss alert", children: "\u00D7" })) : null] }));
}
export function AlertTitle({ className, ...props }) {
    return (_jsx("h4", { className: className ? `mw-ui-alert-title ${className}` : "mw-ui-alert-title", ...props }));
}
export function AlertDescription({ className, ...props }) {
    return (_jsx("p", { className: className
            ? `mw-ui-alert-description ${className}`
            : "mw-ui-alert-description", ...props }));
}





