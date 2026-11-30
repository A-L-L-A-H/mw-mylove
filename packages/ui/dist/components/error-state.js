"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function ErrorState({ code, title, description, headingLevel = 3, basePath = "/", onRetry, retryLabel = "Try again", primaryAction, fx = "auto", className = "", role = "alert", "aria-label": ariaLabel, stateSlug, retrying = false, }) {
    const Heading = `h${headingLevel}`;
    const safeBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
    const artSrc = `${safeBase}illustrations/error-signal-lost.webp`;
    const pfx = useComponentPixelFx({
        kind: "error-state",
        fx,
        placement: "background",
    });
    return (_jsxs("section", { role: role, "aria-label": ariaLabel, "data-state-slug": stateSlug, className: cn("mw-ui-error-state", className), ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: "0.85rem",
            padding: "1.25rem",
            border: "2px solid var(--mw-destructive)",
            background: "var(--mw-surface)",
            boxShadow: "var(--mw-shadow-ink)",
        }, children: [pfx.layer, _jsxs("div", { style: {
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "1rem",
                }, children: [_jsx("img", { src: artSrc, alt: "", "aria-hidden": "true", width: 88, height: 88, style: {
                            width: "5.5rem",
                            height: "5.5rem",
                            objectFit: "cover",
                            border: "1.5px solid var(--mw-border-strong)",
                            background: "var(--mw-surface-muted)",
                        } }), _jsxs("div", { style: { display: "grid", gap: "0.4rem", flex: "1 1 14rem" }, children: [code ? (_jsx("div", { children: _jsx(Badge, { variant: "destructive", size: "sm", children: code }) })) : null, _jsx(Heading, { style: { margin: 0, fontSize: "1.05rem", fontWeight: 700 }, children: title }), description ? (_jsx("p", { style: {
                                    margin: 0,
                                    fontSize: "0.86rem",
                                    color: "var(--mw-muted-foreground)",
                                }, children: description })) : null, (onRetry || primaryAction) ? (_jsxs("div", { style: { marginTop: "0.25rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }, children: [onRetry ? (_jsx(Button, { size: "sm", variant: "default", onClick: onRetry, disabled: retrying, children: retryLabel })) : null, primaryAction] })) : null] })] })] }));
}





