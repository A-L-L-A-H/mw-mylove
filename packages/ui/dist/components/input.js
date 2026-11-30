"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export const Input = forwardRef(function Input({ className, fx = "auto", ...props }, ref) {
    const pfx = useComponentPixelFx({ kind: "input", fx });
    return (_jsx("input", { ref: ref, className: cn("mw-ui-input", className), ...pfx.dataAttributes, ...props }));
});





