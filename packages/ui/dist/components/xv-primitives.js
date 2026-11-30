"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { cn } from "../lib/cn.js";
import { useComponentPixelFx } from "../pixelfx.js";
const toneClass = {
    yellow: "mw-ui-xv-tone-yellow",
    magenta: "mw-ui-xv-tone-magenta",
    cyan: "mw-ui-xv-tone-cyan",
    ok: "mw-ui-xv-tone-ok",
    err: "mw-ui-xv-tone-err",
    cream: "mw-ui-xv-tone-cream",
    neutral: "mw-ui-xv-tone-neutral",
};
export function MonoBadge({ children, tone = "neutral", className, }) {
    return (_jsx("span", { className: cn("mw-ui-xv-mono-badge", toneClass[tone], className), children: children }));
}
export function ComicSticker({ children, tone = "cream", tilt = "-2deg", className, }) {
    return (_jsx("span", { className: cn("mw-ui-xv-comic-sticker", toneClass[tone], className), style: { "--mw-xv-tilt": tilt }, children: children }));
}
export function StatTile({ label, value, sublabel, icon, tone = "yellow", className, }) {
    return (_jsxs("article", { className: cn("mw-ui-xv-stat-tile", toneClass[tone], className), children: [_jsxs("header", { children: [_jsx("span", { children: label }), _jsx("span", { "aria-hidden": "true", children: icon })] }), _jsx("strong", { children: value }), sublabel ? _jsx("small", { children: sublabel }) : null] }));
}
export function StageHeroBanner({ sceneCode, sticker, title, subtitle, tone = "yellow", actions, className, fx = "auto", }) {
    const pfx = useComponentPixelFx({
        kind: "xv-primitives",
        fx,
        placement: "background",
    });
    return (_jsxs("section", { className: cn("mw-ui-xv-stage-hero", className), ...pfx.dataAttributes, ...pfx.handlers, children: [pfx.layer, _jsxs("div", { className: "mw-ui-xv-stage-hero-content", children: [_jsxs("div", { children: [_jsxs("div", { className: "mw-ui-xv-stage-hero-labels", children: [_jsx(MonoBadge, { tone: "cream", children: sceneCode }), _jsx(ComicSticker, { tone: tone, children: sticker })] }), _jsx("h1", { children: title }), _jsx("p", { children: subtitle })] }), actions ? _jsx("div", { className: "mw-ui-xv-actions", children: actions }) : null] }), _jsx("div", { className: "mw-ui-xv-hazard" })] }));
}
export function SectionCard({ title, subtitle, icon, sticker, stickerTone = "yellow", accent = "neutral", actions, children, className, }) {
    return (_jsxs("section", { className: cn("mw-ui-xv-section-card", toneClass[accent], className), children: [_jsxs("header", { children: [_jsxs("div", { className: "mw-ui-xv-section-heading", children: [icon ? _jsx("span", { className: "mw-ui-xv-section-icon", children: icon }) : null, _jsxs("div", { children: [_jsxs("div", { className: "mw-ui-xv-section-title", children: [_jsx("h2", { children: title }), sticker ? (_jsx(ComicSticker, { tone: stickerTone, children: sticker })) : null] }), subtitle ? _jsx("p", { children: subtitle }) : null] })] }), actions ? _jsx("div", { className: "mw-ui-xv-actions", children: actions }) : null] }), _jsx("div", { className: "mw-ui-xv-section-body", children: children })] }));
}
export function CopyableSnippet({ label, value, tone = "cyan", className, }) {
    const [copied, setCopied] = useState(false);
    async function copy() {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
        }
        catch {
            setCopied(false);
        }
    }
    return (_jsxs("div", { className: cn("mw-ui-xv-copyable", className), children: [_jsxs("div", { children: [_jsx(MonoBadge, { tone: tone, children: label }), _jsx("code", { children: value })] }), _jsx("button", { type: "button", onClick: copy, children: copied ? "GOT IT!" : "COPY" })] }));
}
export function ToastStack({ notices, onDismiss, className, }) {
    if (!notices.length)
        return null;
    return (_jsx("div", { className: cn("mw-ui-xv-toast-stack", className), children: notices.map((notice) => (_jsxs("div", { className: cn("mw-ui-xv-toast", toneClass[notice.tone === "info" ? "yellow" : notice.tone]), role: "status", children: [_jsx("span", { children: notice.tone === "err" ? "!" : notice.tone === "ok" ? "✓" : "i" }), _jsx("span", { children: notice.message }), _jsx("button", { type: "button", onClick: () => onDismiss(notice.id), "aria-label": "Dismiss notification", children: "\u00D7" })] }, notice.id))) }));
}




