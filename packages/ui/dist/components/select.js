"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Select as RadixSelect } from "radix-ui";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export const Select = RadixSelect.Root;
export const SelectValue = RadixSelect.Value;
export function SelectTrigger({ className, children, fx = "auto", ...props }) {
    const pfx = useComponentPixelFx({ kind: "select", fx });
    return (_jsxs(RadixSelect.Trigger, { className: cn("mw-ui-select-trigger", className), ...pfx.dataAttributes, ...props, children: [children, _jsx(RadixSelect.Icon, { "aria-hidden": "true", children: "\u25BE" })] }));
}
export function SelectContent({ className, children, position = "popper", fx = "auto", ...props }) {
    const pfx = useComponentPixelFx({
        kind: "select",
        fx,
        placement: "background",
    });
    return (_jsx(RadixSelect.Portal, { children: _jsxs(RadixSelect.Content, { position: position, sideOffset: 4, className: cn("mw-ui-select-content", className), ...pfx.dataAttributes, ...pfx.handlers, ...props, children: [pfx.layer, _jsx(RadixSelect.Viewport, { children: children })] }) }));
}
export function SelectItem({ className, children, ...props }) {
    return (_jsx(RadixSelect.Item, { className: cn("mw-ui-select-item", className), ...props, children: _jsx(RadixSelect.ItemText, { children: children }) }));
}





