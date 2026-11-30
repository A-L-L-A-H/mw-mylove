"use client";
import { jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
export const StatusPill = forwardRef(function StatusPill({ className, variant, size = "sm", pulse = true, fx = "auto", children, ...props }, ref) {
    const pfx = useComponentPixelFx({
        kind: "status-pill",
        fx,
        placement: "background",
    });
    const classes = [
        "mw-ui-status-pill",
        `mw-ui-status-pill--${variant}`,
        size !== "md" ? `mw-ui-status-pill--${size}` : "",
        pulse ? "mw-ui-status-pill--pulse" : "",
        className,
    ]
        .filter(Boolean)
        .join(" ");
    return (_jsxs("span", { ref: ref, "data-slot": "status-pill", "data-variant": variant, "data-size": size, className: classes, ...pfx.dataAttributes, ...pfx.handlers, ...props, children: [pfx.layer, children] }));
});





