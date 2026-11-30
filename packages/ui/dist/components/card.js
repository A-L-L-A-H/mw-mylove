"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { JaggedBorderSvg, PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentFxProp, } from "../pixelfx-registry.js";
import { cn } from "../utils.js";
const CARD_VARIANT_BORDER_COLOR = {
    default: "var(--mw-cyan)",
    elevated: "var(--mw-yellow)",
    muted: "var(--mw-border-strong)",
    interactive: "var(--mw-magenta)",
};
export function Card({ variant = "default", padding = "md", jagged = true, jaggedColor, fx, fxAura = "auto", fxPalette, fxTrigger, className, children, onMouseEnter, onMouseLeave, onFocus, onBlur, ...props }) {
    const [engaged, setEngaged] = useState(false);
    const resolved = resolveComponentFxProp("card", variant, fx ?? fxAura);
    const resolvedEffectId = resolved?.effectId ?? null;
    const resolvedPalette = fxPalette ?? resolved?.paletteId ?? "empire-yellow";
    const effectiveTrigger = fxTrigger ??
        (variant === "elevated" || variant === "interactive" ? "always" : "hover");
    const resolvedBorderColor = jaggedColor ?? CARD_VARIANT_BORDER_COLOR[variant];
    const fxActive = Boolean(resolvedEffectId && (effectiveTrigger === "always" || engaged));
    return (_jsxs("div", { className: cn("mw-ui-card", className), "data-variant": variant, "data-padding": padding, "data-jagged": jagged ? "true" : undefined, "data-fx-aura": resolvedEffectId ?? undefined, "data-pixelfx": resolvedEffectId ?? undefined, "data-pixelfx-ready": resolvedEffectId ? "true" : undefined, onMouseEnter: (event) => {
            if (resolvedEffectId && effectiveTrigger === "hover")
                setEngaged(true);
            onMouseEnter?.(event);
        }, onMouseLeave: (event) => {
            if (resolvedEffectId && effectiveTrigger === "hover")
                setEngaged(false);
            onMouseLeave?.(event);
        }, onFocus: (event) => {
            if (resolvedEffectId && effectiveTrigger === "hover")
                setEngaged(true);
            onFocus?.(event);
        }, onBlur: (event) => {
            if (resolvedEffectId && effectiveTrigger === "hover")
                setEngaged(false);
            onBlur?.(event);
        }, ...props, children: [jagged ? _jsx(JaggedBorderSvg, { color: resolvedBorderColor }) : null, resolved && resolvedEffectId ? (_jsx(PixelFxComponentLayer, { effectId: resolvedEffectId, paletteId: resolvedPalette, layer: resolved.layer, loop: true, active: fxActive, speed: resolved.speed, seed: resolved.seed, lightK: resolved.lightK, placement: "background" })) : null, children] }));
}
export function CardHeader({ className, ...props }) {
    return (_jsx("div", { className: className ? `mw-ui-card-header ${className}` : "mw-ui-card-header", ...props }));
}
export function CardTitle({ className, ...props }) {
    return (_jsx("h4", { className: className ? `mw-ui-card-title ${className}` : "mw-ui-card-title", ...props }));
}
export function CardDescription({ className, ...props }) {
    return (_jsx("p", { className: className
            ? `mw-ui-card-description ${className}`
            : "mw-ui-card-description", ...props }));
}
export function CardContent({ className, ...props }) {
    return _jsx("div", { className: className, ...props });
}
export function CardFooter({ className, ...props }) {
    return (_jsx("div", { className: className ? `mw-ui-card-footer ${className}` : "mw-ui-card-footer", ...props }));
}





