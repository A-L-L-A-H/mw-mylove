"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function Separator({ orientation = "horizontal", variant = "solid", label, fx = "auto", className, ...props }) {
    const pfx = useComponentPixelFx({ kind: "separator", fx });
    if (orientation === "vertical") {
        return (_jsx("span", { role: "separator", "aria-orientation": "vertical", className: cn("mw-ui-separator", className), "data-orientation": "vertical", "data-variant": variant, ...pfx.dataAttributes, ...props }));
    }
    return (_jsxs("div", { role: "separator", "aria-orientation": "horizontal", className: cn("mw-ui-separator", className), "data-orientation": "horizontal", "data-variant": variant, ...pfx.dataAttributes, ...props, children: [_jsx("hr", { className: "mw-ui-separator-line" }), label ? _jsx("span", { children: label }) : null, label ? _jsx("hr", { className: "mw-ui-separator-line" }) : null] }));
}





