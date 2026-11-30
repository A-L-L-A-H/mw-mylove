"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function Table({ density = "comfortable", scrollLabel, fx = "auto", className = "", children, ...rest }) {
    const pfx = useComponentPixelFx({
        kind: "table",
        fx,
        placement: "background",
    });
    return (_jsxs("div", { className: "mw-ui-table-scroll", role: "region", "aria-label": scrollLabel ?? "Scrollable data table", tabIndex: 0, ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflowX: "auto",
            border: "var(--mw-frame-width, 1.5px) solid var(--mw-border)",
            background: "var(--mw-surface)",
        }, children: [pfx.layer, _jsx("table", { className: cn("mw-ui-table", className), "data-density": density, style: {
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: density === "compact" ? "0.82rem" : "0.9rem",
                    textAlign: "left",
                    ...rest.style,
                }, ...rest, children: children })] }));
}
export function TableHead({ className = "", ...rest }) {
    return (_jsx("thead", { className: `mw-ui-table-head ${className}`.trim(), style: {
            background: "var(--mw-surface-muted)",
            borderBottom: "var(--mw-frame-width, 1.5px) solid var(--mw-border)",
            ...rest.style,
        }, ...rest }));
}
export function TableBody({ className = "", ...rest }) {
    return _jsx("tbody", { className: `mw-ui-table-body ${className}`.trim(), ...rest });
}
export function TableRow({ className = "", ...rest }) {
    return (_jsx("tr", { className: `mw-ui-table-row ${className}`.trim(), style: {
            borderBottom: "1px solid var(--mw-border)",
            ...rest.style,
        }, ...rest }));
}
export function TableHeader({ className = "", ...rest }) {
    return (_jsx("th", { className: `mw-ui-table-header ${className}`.trim(), style: {
            padding: "0.65rem 0.85rem",
            fontWeight: 700,
            fontSize: "0.78rem",
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "var(--mw-muted-foreground)",
            ...rest.style,
        }, ...rest }));
}
export function TableCell({ className = "", ...rest }) {
    return (_jsx("td", { className: `mw-ui-table-cell ${className}`.trim(), style: {
            padding: "0.6rem 0.85rem",
            verticalAlign: "middle",
            ...rest.style,
        }, ...rest }));
}
export function TableCaption({ className = "", ...rest }) {
    return (_jsx("caption", { className: `mw-ui-table-caption ${className}`.trim(), style: {
            padding: "0.5rem 0.85rem",
            fontSize: "0.85rem",
            fontWeight: 600,
            color: "var(--mw-muted-foreground)",
            textAlign: "left",
            ...rest.style,
        }, ...rest }));
}





