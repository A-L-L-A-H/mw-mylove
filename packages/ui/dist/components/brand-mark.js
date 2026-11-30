"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function BrandMark({ variant = "lockup", tone = "dark", basePath = "/", fx = "auto", className = "", }) {
    const pfx = useComponentPixelFx({
        kind: "brand-mark",
        fx,
        placement: "compact",
    });
    const safeBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
    const fileMap = {
        symbol: {
            dark: "brand/brand-symbol-dark.svg",
            light: "brand/brand-symbol-light.svg",
        },
        lockup: {
            dark: "brand/brand-lockup-dark.svg",
            light: "brand/brand-lockup-light.svg",
        },
        wordmark: {
            dark: "brand/brand-wordmark-dark.svg",
            light: "brand/brand-wordmark-light.svg",
        },
    };
    return (_jsxs("span", { className: cn("mw-ui-brand-mark", className), "data-variant": variant, "data-tone": tone, ...pfx.dataAttributes, ...pfx.handlers, style: { position: "relative", display: "inline-flex", alignItems: "center" }, children: [pfx.layer, _jsx("img", { src: `${safeBase}${fileMap[variant][tone]}`, alt: "MoonWitness", style: {
                    height: variant === "symbol" ? "2rem" : "2.15rem",
                    width: "auto",
                    display: "block",
                    position: "relative",
                    zIndex: 2,
                } })] }));
}





