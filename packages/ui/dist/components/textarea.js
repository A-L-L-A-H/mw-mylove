"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export const Textarea = forwardRef(function Textarea({ className, fx = "auto", ...props }, ref) {
    const pfx = useComponentPixelFx({ kind: "textarea", fx });
    return (_jsx("textarea", { ref: ref, className: cn("mw-ui-textarea", className), ...pfx.dataAttributes, ...props }));
});





