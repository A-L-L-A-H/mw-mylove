"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from "react";
import { Button } from "./button.js";
import { Badge } from "./badge.js";
import { sanitizeUrl } from "./breadcrumbs.js";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";
export function UpdateBanner({ currentVersion, availableVersion, status, releaseUrl, onCheck, onInstall, onDismiss, fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const safeReleaseUrl = sanitizeUrl(releaseUrl);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("update-banner", status === "ready" ? "success" : "info");
    return (_jsxs("div", { role: "status", className: `mw-ui-update-banner ${className}`.trim(), "data-status": status, "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            padding: "0.75rem 1rem",
            border: "2px solid var(--mw-border-strong)",
            background: "var(--mw-surface)",
            boxShadow: "var(--mw-shadow-ink)",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("div", { style: { position: "relative", zIndex: 2, display: "grid", gap: "0.2rem" }, children: [_jsxs("div", { style: { display: "flex", alignItems: "center", gap: "0.5rem" }, children: [_jsx(Badge, { variant: status === "ready" ? "success" : "cyan", size: "sm", children: status.toUpperCase() }), _jsx("strong", { style: { fontSize: "0.9rem" }, children: status === "available"
                                    ? `Update v${availableVersion ?? "next"} available`
                                    : status === "ready"
                                        ? `v${availableVersion ?? currentVersion} ready to restart`
                                        : status === "checking"
                                            ? "Checking for updates..."
                                            : status === "downloading"
                                                ? "Downloading release..."
                                                : `Running v${currentVersion}` })] }), _jsxs("small", { style: { color: "var(--mw-muted-foreground)" }, children: ["Current version: v", currentVersion, safeReleaseUrl ? (_jsxs(_Fragment, { children: [" · ", _jsx("a", { href: safeReleaseUrl, target: "_blank", rel: "noreferrer", children: "Release notes" })] })) : null] })] }), _jsxs("div", { style: { position: "relative", zIndex: 2, display: "flex", flexWrap: "wrap", gap: "0.45rem" }, children: [status === "idle" && onCheck ? (_jsx(Button, { size: "xs", variant: "outline", onClick: onCheck, children: "Check for updates" })) : null, (status === "available" || status === "ready") && onInstall ? (_jsx(Button, { size: "xs", variant: "default", onClick: onInstall, children: status === "ready" ? "Restart & apply" : "Install update" })) : null, onDismiss ? (_jsx(Button, { size: "xs", variant: "ghost", onClick: onDismiss, children: "Dismiss" })) : null] })] }));
}





