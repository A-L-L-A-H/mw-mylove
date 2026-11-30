"use client";
import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function FilterFacetBar({ facets, onFacetRemove, fx = "auto", children, className = "", }) {
    const pfx = useComponentPixelFx({
        kind: "filter-facet-bar",
        fx,
        placement: "burst",
    });
    return (_jsxs("div", { className: cn("mw-ui-filter-facet-bar", className), ...pfx.dataAttributes, style: {
            position: "relative",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "0.5rem",
        }, children: [pfx.layer, facets.map((facet) => (_jsxs("span", { style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    padding: "0.25rem 0.55rem",
                    border: "1.5px solid var(--mw-border-strong)",
                    background: "var(--mw-surface)",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                }, children: [_jsxs("span", { style: { color: "var(--mw-muted-foreground)" }, children: [facet.label, ":"] }), _jsx("span", { children: facet.value }), onFacetRemove ? (_jsx("button", { type: "button", "aria-label": `Remove filter ${facet.label}: ${facet.value}`, onClick: (e) => {
                            pfx.triggerBurst(e);
                            onFacetRemove(facet.id);
                        }, style: {
                            border: "none",
                            background: "transparent",
                            color: "var(--mw-foreground)",
                            cursor: "pointer",
                            fontWeight: 700,
                            padding: "0 0.15rem",
                            lineHeight: 1,
                        }, children: "\u00D7" })) : null] }, facet.id))), children] }));
}





