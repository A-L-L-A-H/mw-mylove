"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, } from "react";
import { cn } from "../lib/cn.js";
import { useComponentPixelFx } from "../pixelfx.js";
export const DnaIcon = forwardRef(function DnaIcon({ treatment = "cel-ink", tone = "primary", size = "md", motion = "pop", label, className, children, fx = "auto", ...props }, ref) {
    const pfx = useComponentPixelFx({
        kind: "dna-icon",
        fx,
        placement: "background",
    });
    return (_jsxs("span", { ref: ref, role: label ? "img" : undefined, "aria-label": label, "aria-hidden": label ? undefined : true, "data-slot": "dna-icon", "data-treatment": treatment, "data-tone": tone, "data-size": size, "data-motion": motion, className: cn("mw-ui-dna-icon", className), ...pfx.dataAttributes, ...pfx.handlers, ...props, children: [pfx.layer, _jsx("span", { className: "mw-ui-dna-icon-glyph", children: children })] }));
});
DnaIcon.displayName = "DnaIcon";




