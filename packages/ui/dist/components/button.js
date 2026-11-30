"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cloneElement, forwardRef, isValidElement, useCallback, useState, } from "react";
import { JaggedBorderSvg, PixelFxCanvas, usePixelFxBurst } from "../pixelfx.js";
import { resolveButtonPixelFxLifecycle, } from "../pixelfx-registry.js";
import { cn } from "../utils.js";
const VARIANT_JAGGED_BORDER_TOKEN = {
    default: "var(--mw-yellow)",
    magenta: "var(--mw-magenta)",
    destructive: "var(--mw-destructive)",
    outline: "var(--mw-cyan)",
    secondary: "var(--mw-yellow)",
    ghost: "var(--mw-cyan)",
    link: "var(--mw-magenta)",
};
export const Button = forwardRef(function Button({ variant = "default", size = "default", treatment, fx = "auto", fxMode, fxPalette, jagged, loading = false, disabled = false, asChild = false, className, children, onClick, onMouseEnter, onMouseLeave, onMouseMove, onFocus, onBlur, type = "button", ...props }, ref) {
    const [engaged, setEngaged] = useState(false);
    const burst = usePixelFxBurst();
    const isBlocked = Boolean(disabled || loading);
    const isQuietVariant = variant === "ghost" || variant === "link";
    const effectiveTreatment = treatment ?? (isQuietVariant ? "solid" : "pixelfx");
    const mergedClass = cn("mw-ui-button", className);
    const effectiveFxMode = fxMode ??
        (effectiveTreatment === "pixelfx" && !isQuietVariant
            ? "living"
            : "reactive");
    const showJagged = jagged ?? (effectiveTreatment === "pixelfx" && !isQuietVariant);
    const lifecycle = resolveButtonPixelFxLifecycle(variant, fx, effectiveFxMode);
    const handlePointerMove = useCallback((event) => {
        if (!isBlocked) {
            const rect = event.currentTarget.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                const px = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
                const py = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
                event.currentTarget.style.setProperty("--mw-btn-px", `${px.toFixed(1)}%`);
                event.currentTarget.style.setProperty("--mw-btn-py", `${py.toFixed(1)}%`);
            }
        }
        onMouseMove?.(event);
    }, [isBlocked, onMouseMove]);
    if (asChild && isValidElement(children)) {
        const child = children;
        const childClass = cn(mergedClass, typeof child.props.className === "string"
            ? child.props.className
            : undefined);
        const existingClick = child.props.onClick;
        return cloneElement(child, {
            ...props,
            className: childClass,
            "data-variant": variant,
            "data-size": size,
            "data-treatment": effectiveTreatment,
            "data-fx": typeof fx === "string" ? fx : fx ? "auto" : undefined,
            "data-fx-mode": lifecycle ? effectiveFxMode : "none",
            "data-jagged": showJagged ? "true" : undefined,
            "data-pixelfx": lifecycle?.burst.effectId,
            "data-pixelfx-ready": lifecycle ? "true" : undefined,
            "data-loading": loading ? "true" : undefined,
            "aria-disabled": isBlocked ? "true" : undefined,
            "aria-busy": loading ? "true" : undefined,
            tabIndex: isBlocked ? -1 : child.props.tabIndex,
            onClick: (event) => {
                if (isBlocked) {
                    event.preventDefault();
                    event.stopPropagation();
                    return;
                }
                existingClick?.(event);
                onClick?.(event);
            },
        });
    }
    const showAmbient = Boolean(lifecycle) && !isBlocked && effectiveFxMode === "living";
    const showHover = Boolean(lifecycle) &&
        !isBlocked &&
        engaged &&
        effectiveFxMode !== "burst";
    const showBurst = Boolean(lifecycle) && burst.active;
    const fxState = loading
        ? "loading"
        : disabled
            ? "disabled"
            : showBurst
                ? "burst"
                : engaged
                    ? "engaged"
                    : "idle";
    const ambientPalette = fxPalette ?? lifecycle?.ambient.paletteId;
    const hoverPalette = fxPalette ?? lifecycle?.hover.paletteId;
    const burstPalette = fxPalette ?? lifecycle?.burst.paletteId;
    const loadingPalette = fxPalette ?? lifecycle?.loading.paletteId;
    return (_jsxs("button", { ref: ref, type: type, className: mergedClass, "data-variant": variant, "data-size": size, "data-treatment": effectiveTreatment, "data-fx": typeof fx === "string" ? fx : fx ? "auto" : undefined, "data-fx-mode": lifecycle ? effectiveFxMode : "none", "data-fx-state": fxState, "data-fx-burst": showBurst ? "true" : "false", "data-jagged": showJagged ? "true" : undefined, "data-pixelfx": lifecycle?.burst.effectId, "data-pixelfx-ambient": showAmbient ? lifecycle?.ambient.effectId : undefined, "data-pixelfx-ready": lifecycle ? "true" : undefined, "data-loading": loading ? "true" : undefined, disabled: isBlocked, "aria-busy": loading || undefined, onMouseEnter: (event) => {
            if (!isBlocked)
                setEngaged(true);
            onMouseEnter?.(event);
        }, onMouseLeave: (event) => {
            setEngaged(false);
            onMouseLeave?.(event);
        }, onMouseMove: handlePointerMove, onFocus: (event) => {
            if (!isBlocked)
                setEngaged(true);
            onFocus?.(event);
        }, onBlur: (event) => {
            setEngaged(false);
            onBlur?.(event);
        }, onClick: (event) => {
            if (isBlocked) {
                event.preventDefault();
                return;
            }
            if (lifecycle) {
                burst.trigger(event);
            }
            onClick?.(event);
        }, ...props, children: [showJagged ? (_jsx(JaggedBorderSvg, { color: VARIANT_JAGGED_BORDER_TOKEN[variant], className: "mw-ui-button-jagged-svg" })) : null, showAmbient && lifecycle ? (_jsx("span", { className: "mw-ui-button-fx-ambient", "aria-hidden": "true", children: _jsx(PixelFxCanvas, { effectId: lifecycle.ambient.effectId, paletteId: ambientPalette, layer: lifecycle.ambient.layer, loop: true, active: showAmbient, speed: lifecycle.ambient.speed, seed: lifecycle.ambient.seed, lightK: lifecycle.ambient.lightK, width: 144, height: 52, className: "mw-ui-button-fx-ambient-canvas" }) })) : null, showHover && lifecycle ? (_jsx("span", { className: "mw-ui-button-fx-hover", "aria-hidden": "true", children: _jsx(PixelFxCanvas, { effectId: lifecycle.hover.effectId, paletteId: hoverPalette, layer: lifecycle.hover.layer, loop: true, active: showHover, speed: lifecycle.hover.speed, seed: lifecycle.hover.seed, lightK: lifecycle.hover.lightK, width: 168, height: 72, className: "mw-ui-button-fx-canvas" }) })) : null, _jsxs("span", { className: "mw-ui-button-label", children: [loading ? (lifecycle ? (_jsx("span", { className: "mw-ui-button-fx-loading", "aria-hidden": "true", children: _jsx(PixelFxCanvas, { effectId: lifecycle.loading.effectId, paletteId: loadingPalette, layer: lifecycle.loading.layer, loop: true, active: loading, speed: lifecycle.loading.speed, seed: lifecycle.loading.seed, lightK: lifecycle.loading.lightK, width: 44, height: 44, className: "mw-ui-button-fx-loading-canvas" }) })) : (_jsx("span", { className: "mw-ui-spinner-ring", style: { width: "0.85em", height: "0.85em", borderWidth: "2px" }, "aria-hidden": "true" }))) : null, children] }), showBurst && lifecycle ? (_jsx("span", { className: "mw-ui-button-fx", "aria-hidden": "true", children: _jsx(PixelFxCanvas, { effectId: lifecycle.burst.effectId, paletteId: burstPalette, layer: lifecycle.burst.layer, loop: false, active: burst.active, speed: lifecycle.burst.speed, seed: burst.triggerKey + 1, triggerKey: burst.triggerKey, lightK: lifecycle.burst.lightK, originXRatio: burst.originXRatio, originYRatio: burst.originYRatio, width: 160, height: 96, className: "mw-ui-button-fx-canvas", onComplete: burst.handleComplete }) })) : null] }));
});





