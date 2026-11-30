"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Accordion as RadixAccordion } from "radix-ui";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function Accordion({ className, fx = "auto", ...props }) {
    const pfx = useComponentPixelFx({ kind: "accordion", fx });
    return (_jsx(RadixAccordion.Root, { className: cn("mw-ui-accordion", className), ...pfx.dataAttributes, ...props }));
}
export function AccordionItem({ className, ...props }) {
    return (_jsx(RadixAccordion.Item, { className: cn("mw-ui-accordion-item", className), ...props }));
}
export function AccordionTrigger({ className, children, fx = "auto", onClick, ...props }) {
    const pfx = useComponentPixelFx({
        kind: "accordion",
        fx,
        placement: "burst",
    });
    return (_jsx(RadixAccordion.Header, { style: { margin: 0 }, children: _jsxs(RadixAccordion.Trigger, { className: cn("mw-ui-accordion-trigger", className), ...pfx.dataAttributes, onClick: (e) => {
                pfx.triggerBurst(e);
                onClick?.(e);
            }, ...props, children: [_jsx("span", { children: children }), _jsx("span", { "aria-hidden": "true", children: "\u25BE" }), pfx.layer] }) }));
}
export function AccordionContent({ className, ...props }) {
    return (_jsx(RadixAccordion.Content, { className: cn("mw-ui-accordion-content", className), ...props }));
}





