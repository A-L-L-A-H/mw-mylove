"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useId } from "react";
import { Label } from "./label.js";
import { Input } from "./input.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function DatePicker({ label, value, onValueChange, includeTime = false, description, fx = "auto", className = "", }) {
    const id = useId();
    const dateVal = value?.date ?? "";
    const timeVal = value?.time ?? "";
    const pfx = useComponentPixelFx({ kind: "date-picker", fx });
    return (_jsxs("div", { className: cn("mw-ui-date-picker", className), ...pfx.dataAttributes, ...pfx.handlers, style: { position: "relative", display: "grid", gap: "0.4rem" }, children: [pfx.layer, _jsx(Label, { htmlFor: `${id}-date`, children: label }), _jsxs("div", { style: { display: "flex", gap: "0.5rem", flexWrap: "wrap" }, children: [_jsx(Input, { id: `${id}-date`, type: "date", value: dateVal, onChange: (event) => {
                            const nextDate = event.currentTarget.value;
                            if (!nextDate && !timeVal) {
                                onValueChange(null);
                            }
                            else {
                                onValueChange({ date: nextDate, time: includeTime ? timeVal : undefined });
                            }
                        } }), includeTime ? (_jsx(Input, { id: `${id}-time`, type: "time", "aria-label": `${label} time`, value: timeVal, onChange: (event) => {
                            const nextTime = event.currentTarget.value;
                            onValueChange({ date: dateVal, time: nextTime });
                        } })) : null] }), description ? (_jsx("small", { style: { color: "var(--mw-muted-foreground)", fontSize: "0.78rem" }, children: description })) : null] }));
}





