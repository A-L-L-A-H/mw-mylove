"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function Toolbar({ filters, actions, fx = "auto", className = "", children, ...rest }) {
    const pfx = useComponentPixelFx({
        kind: "toolbar",
        fx,
        placement: "background",
    });
    return (_jsxs("div", { role: "toolbar", className: cn("mw-ui-toolbar", className), ...pfx.dataAttributes, ...pfx.handlers, ...rest, children: [pfx.layer, filters ? _jsx("div", { className: "mw-ui-toolbar-filters", children: filters }) : null, children, actions ? _jsx("div", { className: "mw-ui-toolbar-actions", children: actions }) : null] }));
}





