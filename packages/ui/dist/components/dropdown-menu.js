"use client";
import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { DropdownMenu as RadixDropdown } from "radix-ui";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export const DropdownMenu = RadixDropdown.Root;
export const DropdownMenuTrigger = RadixDropdown.Trigger;
export function DropdownMenuContent({ className, sideOffset = 6, fx = "auto", children, ...props }) {
    const pfx = useComponentPixelFx({
        kind: "dropdown-menu",
        fx,
        placement: "background",
    });
    return (_jsx(RadixDropdown.Portal, { children: _jsxs(RadixDropdown.Content, { sideOffset: sideOffset, className: cn("mw-ui-dropdown-content", className), ...pfx.dataAttributes, ...pfx.handlers, ...props, children: [pfx.layer, children] }) }));
}
export function DropdownMenuLabel({ className, ...props }) {
    return (_jsx(RadixDropdown.Label, { className: cn("mw-ui-dropdown-label", className), ...props }));
}
export function DropdownMenuItem({ className, variant, ...props }) {
    return (_jsx(RadixDropdown.Item, { "data-variant": variant ?? "default", className: cn("mw-ui-dropdown-item", className), ...props }));
}
export function DropdownMenuSeparator({ className, ...props }) {
    return (_jsx(RadixDropdown.Separator, { className: cn("mw-ui-dropdown-separator", className), ...props }));
}





