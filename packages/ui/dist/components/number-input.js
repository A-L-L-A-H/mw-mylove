"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { Label } from "./label.js";
import { Input } from "./input.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function NumberInput({ label, value, onValueChange, min, max, step, integer = false, description, fx = "auto", className = "", }) {
    const id = useId();
    const pfx = useComponentPixelFx({ kind: "number-input", fx });
    return (_jsxs("div", { className: cn("mw-ui-number-input", className), ...pfx.dataAttributes, ...pfx.handlers, style: { position: "relative", display: "grid", gap: "0.4rem" }, children: [pfx.layer, _jsx(Label, { htmlFor: id, children: label }), _jsx(Input, { id: id, type: "number", min: min, max: max, step: step ?? (integer ? 1 : "any"), value: value === null ? "" : String(value), onChange: (event) => {
                    const raw = event.currentTarget.value.trim();
                    if (!raw) {
                        onValueChange(null);
                        return;
                    }
                    let parsed = Number(raw);
                    if (Number.isNaN(parsed))
                        return;
                    if (integer)
                        parsed = Math.trunc(parsed);
                    if (typeof min === "number")
                        parsed = Math.max(min, parsed);
                    if (typeof max === "number")
                        parsed = Math.min(max, parsed);
                    onValueChange(parsed);
                } }), description ? (_jsx("small", { style: { color: "var(--mw-muted-foreground)", fontSize: "0.78rem" }, children: description })) : null] }));
}





