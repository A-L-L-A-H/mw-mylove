"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function Skeleton({ label, fx = "auto", className, ...props }) {
    const pfx = useComponentPixelFx({
        kind: "skeleton",
        fx,
        placement: "background",
    });
    return (_jsx("div", { role: "status", "aria-busy": "true", "aria-label": label ?? "Loading", className: cn("mw-ui-skeleton", className), ...pfx.dataAttributes, ...pfx.handlers, ...props, children: pfx.layer }));
}





