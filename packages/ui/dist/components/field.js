"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cloneElement, isValidElement, } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function Field({ htmlFor, label, description, error, required = false, fx = "auto", className, children, }) {
    const descId = description ? `${htmlFor}-desc` : undefined;
    const errId = error ? `${htmlFor}-err` : undefined;
    const describedBy = [descId, errId].filter(Boolean).join(" ") || undefined;
    const pfx = useComponentPixelFx({
        kind: "field",
        variant: error ? "error" : "default",
        fx,
    });
    const enhancedChild = isValidElement(children)
        ? cloneElement(children, {
            id: htmlFor,
            "aria-describedby": describedBy,
            "aria-invalid": error ? true : undefined,
            required: required || undefined,
        })
        : children;
    return (_jsxs("div", { className: cn("mw-ui-field", className), ...pfx.dataAttributes, ...pfx.handlers, children: [pfx.layer, _jsxs("label", { className: "mw-ui-label", htmlFor: htmlFor, children: [_jsx("span", { children: label }), required ? (_jsx("span", { "aria-hidden": "true", style: { color: "var(--mw-destructive)" }, children: "*" })) : null] }), enhancedChild, description ? (_jsx("p", { id: descId, className: "mw-ui-field-description", children: description })) : null, error ? (_jsx("p", { id: errId, role: "alert", className: "mw-ui-field-error", children: error })) : null] }));
}





