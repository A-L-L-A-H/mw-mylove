"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { RadioGroup as RadixRadioGroup } from "radix-ui";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function RadioGroup({ className, fx = "auto", ...props }) {
    const pfx = useComponentPixelFx({ kind: "radio-group", fx });
    return (_jsx(RadixRadioGroup.Root, { className: cn("mw-ui-radio-group", className), ...pfx.dataAttributes, ...props }));
}
export function RadioGroupItem({ className, fx = "auto", onClick, ...props }) {
    const pfx = useComponentPixelFx({
        kind: "radio-group",
        fx,
        placement: "burst",
    });
    return (_jsxs(RadixRadioGroup.Item, { className: cn("mw-ui-radio-item", className), ...pfx.dataAttributes, onClick: (e) => {
            pfx.triggerBurst(e);
            onClick?.(e);
        }, ...props, children: [_jsx(RadixRadioGroup.Indicator, { className: "mw-ui-radio-indicator" }), pfx.layer] }));
}





