"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
const accentColorMap = {
    magenta: "var(--mw-magenta)",
    cyan: "var(--mw-cyan)",
    yellow: "var(--mw-yellow)",
    violet: "var(--mw-violet)",
};
export function PageHeader({ title, accentTitle, accent = "magenta", description, actions, treatment = "display", headingLevel = 2, fx = "auto", className = "", ...rest }) {
    const Heading = `h${headingLevel}`;
    const pfx = useComponentPixelFx({
        kind: "page-header",
        variant: accent,
        fx,
        placement: "background",
    });
    return (_jsxs("header", { className: cn("mw-ui-page-header", className), "data-treatment": treatment, ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "0.75rem",
            paddingBottom: "0.65rem",
            borderBottom: "var(--mw-frame-width, 1.5px) solid var(--mw-border)",
            ...rest.style,
        }, ...rest, children: [pfx.layer, _jsxs("div", { style: { display: "grid", gap: "0.25rem", minWidth: 0 }, children: [_jsxs(Heading, { style: {
                            margin: 0,
                            fontFamily: treatment === "brush"
                                ? "var(--mw-font-brush)"
                                : "var(--mw-font-display)",
                            fontSize: headingLevel === 1 ? "2.25rem" : headingLevel === 2 ? "1.65rem" : "1.3rem",
                            lineHeight: 1.05,
                            letterSpacing: "0.02em",
                            textTransform: "uppercase",
                        }, children: [_jsx("span", { children: title }), accentTitle ? (_jsxs(_Fragment, { children: [" ", _jsx("span", { style: { color: accentColorMap[accent] }, children: accentTitle })] })) : null] }), description ? (_jsx("p", { style: {
                            margin: 0,
                            fontSize: "0.86rem",
                            color: "var(--mw-muted-foreground)",
                        }, children: description })) : null] }), actions ? (_jsx("div", { style: {
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "0.5rem",
                }, children: actions })) : null] }));
}





