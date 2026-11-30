"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
export function InboxPopover({ title, subtitle, triggerLabel = "Open inbox", unreadCount = 0, isEmpty = false, emptyLabel = "All caught up.", fx = "auto", children, }) {
    const pfx = useComponentPixelFx({
        kind: "inbox-popover",
        fx,
        placement: "background",
    });
    return (_jsxs(Popover, { children: [_jsx(PopoverTrigger, { asChild: true, children: _jsxs(Button, { size: "sm", variant: "outline", "aria-label": triggerLabel, fx: fx, children: [_jsx("span", { children: triggerLabel }), unreadCount > 0 ? (_jsx(Badge, { variant: "magenta", size: "sm", children: unreadCount })) : null] }) }), _jsx(PopoverContent, { align: "end", style: { width: "20rem" }, fx: fx, ...pfx.dataAttributes, children: _jsxs("div", { style: { display: "grid", gap: "0.55rem", position: "relative", zIndex: 2 }, children: [_jsxs("div", { children: [_jsx("strong", { style: { display: "block", fontSize: "0.92rem" }, children: title }), subtitle ? (_jsx("small", { style: { color: "var(--mw-muted-foreground)" }, children: subtitle })) : null] }), isEmpty ? (_jsx("p", { style: { margin: 0, fontSize: "0.84rem", color: "var(--mw-muted-foreground)" }, children: emptyLabel })) : (_jsx("div", { style: { fontSize: "0.86rem" }, children: children }))] }) })] }));
}





