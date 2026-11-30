"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function ArtworkFrame({ shape = "default", frame = "line", animeEffect = "none", caption, fx = "auto", className, children, ...props }) {
    const pfx = useComponentPixelFx({
        kind: "artwork-frame",
        variant: animeEffect,
        fx,
        placement: "background",
    });
    return (_jsxs("figure", { className: cn("mw-ui-artwork-frame", className), "data-shape": shape, "data-frame": frame, "data-anime-effect": animeEffect, ...pfx.dataAttributes, ...pfx.handlers, ...props, children: [pfx.layer, children, caption ? _jsx("figcaption", { children: caption }) : null] }));
}





