"use client";
import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { Tooltip as RadixTooltip } from "radix-ui";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export const TooltipProvider = RadixTooltip.Provider;
export const Tooltip = RadixTooltip.Root;
export const TooltipTrigger = RadixTooltip.Trigger;
export function TooltipContent({ className, sideOffset = 6, fx = "auto", children, ...props }) {
    const pfx = useComponentPixelFx({
        kind: "tooltip",
        fx,
        placement: "compact",
    });
    return (_jsx(RadixTooltip.Portal, { children: _jsxs(RadixTooltip.Content, { sideOffset: sideOffset, className: cn("mw-ui-tooltip-content", className), ...pfx.dataAttributes, ...props, children: [pfx.layer, children] }) }));
}





