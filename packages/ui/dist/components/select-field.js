"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { forwardRef } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export const SelectField = forwardRef(function SelectField({ className, fx = "auto", ...props }, ref) {
    const pfx = useComponentPixelFx({ kind: "select-field", fx });
    return (_jsx("select", { ref: ref, className: cn("mw-ui-select-field", className), ...pfx.dataAttributes, ...props }));
});





