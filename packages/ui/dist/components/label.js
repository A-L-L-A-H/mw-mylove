"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function Label({ className, fx = "auto", ...props }) {
    const pfx = useComponentPixelFx({ kind: "label", fx });
    return (_jsx("label", { className: cn("mw-ui-label", className), ...pfx.dataAttributes, ...props }));
}





