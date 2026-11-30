"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function sanitizeUrl(url) {
    if (!url)
        return undefined;
    const trimmed = url.trim();
    if (trimmed.startsWith("#") ||
        trimmed.startsWith("/") ||
        trimmed.startsWith("https://") ||
        trimmed.startsWith("http://")) {
        return trimmed;
    }
    return undefined;
}
export function Breadcrumbs({ items, fx = "auto", className = "", ...rest }) {
    const pfx = useComponentPixelFx({ kind: "breadcrumbs", fx });
    return (_jsxs("nav", { "aria-label": rest["aria-label"] ?? "Breadcrumb", className: cn("mw-ui-breadcrumbs", className), ...pfx.dataAttributes, ...pfx.handlers, ...rest, children: [pfx.layer, _jsx("ol", { style: {
                    listStyle: "none",
                    margin: 0,
                    padding: 0,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "0.35rem",
                    fontSize: "0.82rem",
                }, children: items.map((item, idx) => {
                    const safeHref = sanitizeUrl(item.href);
                    const isCurrent = item.current || idx === items.length - 1;
                    return (_jsxs("li", { style: { display: "inline-flex", alignItems: "center", gap: "0.35rem" }, children: [idx > 0 ? (_jsx("span", { "aria-hidden": "true", style: { color: "var(--mw-muted-foreground)" }, children: "/" })) : null, safeHref && !isCurrent ? (item.renderLink ? (item.renderLink(safeHref, item.label)) : (_jsx("a", { href: safeHref, style: {
                                    color: "var(--mw-muted-foreground)",
                                    textDecoration: "underline",
                                    textUnderlineOffset: "0.18em",
                                }, children: item.label }))) : (_jsx("span", { "aria-current": isCurrent ? "page" : undefined, style: {
                                    fontWeight: isCurrent ? 700 : 500,
                                    color: "var(--mw-foreground)",
                                }, children: item.label }))] }, `${item.label}-${idx}`));
                }) })] }));
}





