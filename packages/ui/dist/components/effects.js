"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { PixelFxCanvas, useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function AccentMarker({ children, className, ...rest }) {
    return (_jsx("span", { className: cn("mw-ui-accent-marker", className), ...rest, children: children }));
}
function seededRandom(seed) {
    let value = seed | 0;
    return () => {
        value = (value + 0x6d2b79f5) | 0;
        let t = Math.imul(value ^ (value >>> 15), 1 | value);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
export function AnimeActionLines({ direction = "diagonal", density = "light", seed = 19, className, ...rest }) {
    const count = density === "dense" ? 42 : 20;
    const random = seededRandom(seed);
    const streaks = Array.from({ length: count }, (_, index) => {
        if (direction === "radial") {
            const angle = (index / count) * Math.PI * 2 + random() * 0.05;
            const inner = 260 + random() * 140;
            const width = 0.005 + random() * 0.01;
            const point = (radius, offset) => `${(500 + Math.cos(offset) * radius).toFixed(1)},${(500 + Math.sin(offset) * radius).toFixed(1)}`;
            return `M${point(inner, angle)} L${point(680, angle - width)} L${point(680, angle + width)} Z`;
        }
        if (direction === "horizontal") {
            const y = (index / count) * 960 + random() * 30;
            const start = random() * 340;
            const length = 380 + random() * 520;
            const height = 1.8 + random() * 5;
            const startX = start.toFixed(1);
            const startY = y.toFixed(1);
            const endX = (start + length).toFixed(1);
            const upperY = (y - height * 0.4).toFixed(1);
            const lowerY = (y + height).toFixed(1);
            return `M${startX},${startY} L${endX},${upperY} L${endX},${lowerY} Z`;
        }
        const offset = -200 + (index / count) * 1400 + random() * 28;
        const width = 2 + random() * 5.5;
        const startX = offset.toFixed(1);
        const middleX = (offset + 620).toFixed(1);
        const endX = (offset + 620 + width).toFixed(1);
        const lowerX = (offset + width * 0.4).toFixed(1);
        return `M${startX},1000 L${middleX},0 L${endX},0 L${lowerX},1000 Z`;
    });
    return (_jsx("svg", { "aria-hidden": "true", focusable: "false", viewBox: "0 0 1000 1000", preserveAspectRatio: "none", className: cn("mw-ui-anime-action-lines", className), "data-density": density, "data-direction": direction, ...rest, children: _jsx("g", { fill: "currentColor", children: streaks.map((path, index) => (_jsx("path", { d: path }, index))) }) }));
}
export function Doodle({ kind, className = "", }) {
    return (_jsx("svg", { viewBox: "0 0 32 32", width: "24", height: "24", "aria-hidden": "true", className: `mw-ui-doodle ${className}`.trim(), style: { pointerEvents: "none", display: "inline-block", flexShrink: 0 }, fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", children: kind === "star" ? (_jsx("polygon", { points: "16,3 20,12 29,13 22,19 24,29 16,24 8,29 10,19 3,13 12,12" })) : kind === "bolt" ? (_jsx("polygon", { points: "18,2 7,17 15,17 13,30 25,14 17,14" })) : kind === "smiley" ? (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "16", cy: "16", r: "12" }), _jsx("circle", { cx: "12", cy: "13", r: "1.4", fill: "currentColor" }), _jsx("circle", { cx: "20", cy: "13", r: "1.4", fill: "currentColor" }), _jsx("path", { d: "M11 19c1.5 2.5 8.5 2.5 10 0" })] })) : kind === "arrow" ? (_jsxs(_Fragment, { children: [_jsx("path", { d: "M5 16h21" }), _jsx("path", { d: "M19 9l7 7-7 7" })] })) : kind === "sparkle" ? (_jsxs(_Fragment, { children: [_jsx("path", { d: "M16 2L18 8H24L19 12L21 18L16 14L11 18L13 12L8 8H14Z" }), _jsx("path", { d: "M16 24L18 30H24L19 26L21 32L16 28L11 32L13 26L8 30H14Z" })] })) : (_jsx("path", { d: "M4 23l3-13 6 6 3-9 3 9 6-6 3 13H4z" })) }));
}
export function DecorativeMotif({ kind, className = "", }) {
    return (_jsx("svg", { viewBox: "0 0 80 32", width: "72", height: "28", "aria-hidden": "true", className: `mw-ui-motif ${className}`.trim(), style: { pointerEvents: "none", display: "inline-block", flexShrink: 0 }, fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: kind === "underline" ? (_jsx("path", { d: "M4 22c20-8 48-6 72-2M12 27c18-4 40-3 56-1" })) : kind === "cross-out" ? (_jsxs(_Fragment, { children: [_jsx("path", { d: "M8 24L72 8" }), _jsx("path", { d: "M12 10L68 24" })] })) : kind === "orbit" ? (_jsxs(_Fragment, { children: [_jsx("ellipse", { cx: "40", cy: "16", rx: "32", ry: "10", transform: "rotate(-10 40 16)" }), _jsx("circle", { cx: "40", cy: "16", r: "4", fill: "currentColor" })] })) : kind === "globe-grid" ? (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "40", cy: "16", r: "13" }), _jsx("ellipse", { cx: "40", cy: "16", rx: "6", ry: "13" }), _jsx("line", { x1: "27", y1: "16", x2: "53", y2: "16" })] })) : kind === "moon-phases" ? (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "16", cy: "16", r: "6" }), _jsx("circle", { cx: "40", cy: "16", r: "6", fill: "currentColor" }), _jsx("path", { d: "M62 10a6 6 0 1 0 0 12 4.5 4.5 0 1 1 0-12z", fill: "currentColor" })] })) : (_jsxs(_Fragment, { children: [_jsx("path", { d: "M16 16c8-9 40-9 48 0-8 9-40 9-48 0z" }), _jsx("circle", { cx: "40", cy: "16", r: "5" }), _jsx("circle", { cx: "40", cy: "16", r: "2", fill: "currentColor" })] })) }));
}
export function AnimeImpactBurst({ variant = "impact", liveFx = false, fx = "auto", className = "", }) {
    const pfx = useComponentPixelFx({
        kind: "effects",
        variant,
        fx,
    });
    return (_jsx("span", { "aria-hidden": "true", className: cn("mw-ui-impact-burst", className), "data-variant": variant, "data-live-fx": liveFx ? "true" : "false", ...pfx.dataAttributes, style: {
            position: "relative",
            display: "inline-grid",
            placeItems: "center",
            width: liveFx ? "4.5rem" : "2.75rem",
            height: liveFx ? "4.5rem" : "2.75rem",
            color: variant === "slash" ? "var(--mw-cyan)" : "var(--mw-magenta)",
        }, children: liveFx ? (_jsx(PixelFxCanvas, { effectId: variant === "slash" ? "melee/double-slash" : "explosions/cartoon-pow", paletteId: variant === "slash" ? "cyber-cyan" : "neon-magenta", layer: "all", loop: true, active: true, speed: 1.2, seed: variant === "slash" ? 14 : 5, lightK: 1.25, className: "mw-ui-impact-burst-canvas" })) : (_jsx("svg", { viewBox: "0 0 48 48", width: "40", height: "40", fill: "currentColor", children: variant === "slash" ? (_jsx("path", { d: "M6 40L40 6l4 4L10 44zM14 20l14-14 2 2-14 14z" })) : (_jsx("polygon", { points: "24,2 28,16 42,8 32,20 46,24 32,28 42,40 28,32 24,46 20,32 6,40 16,28 2,24 16,20 6,8 20,16" })) })) }));
}
export function GrungeStamp({ tone = "magenta", tilt = "left", children, className = "", }) {
    const toneColors = {
        magenta: { bg: "var(--mw-magenta)", fg: "var(--mw-on-magenta)" },
        yellow: { bg: "var(--mw-yellow)", fg: "var(--mw-on-accent)" },
        cyan: { bg: "var(--mw-cyan)", fg: "var(--mw-on-accent)" },
        ink: { bg: "var(--mw-night)", fg: "var(--mw-moon)" },
    }[tone];
    const rotate = tilt === "left" ? "-2deg" : tilt === "right" ? "2deg" : "0deg";
    return (_jsx("span", { className: `mw-ui-grunge-stamp ${className}`.trim(), style: {
            display: "inline-flex",
            alignItems: "center",
            padding: "0.2rem 0.55rem",
            background: toneColors.bg,
            color: toneColors.fg,
            border: "1.5px solid var(--mw-border-strong)",
            fontFamily: "var(--mw-font-display)",
            fontSize: "0.75rem",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            transform: `rotate(${rotate})`,
            boxShadow: "2px 2px 0 0 var(--mw-border-strong)",
        }, children: children }));
}
export function ZineSticker({ tone = "yellow", tilt = "left", children, className = "", }) {
    const colors = {
        yellow: { bg: "var(--mw-yellow)", fg: "var(--mw-on-accent)" },
        magenta: { bg: "var(--mw-magenta)", fg: "var(--mw-on-magenta)" },
        cyan: { bg: "var(--mw-cyan)", fg: "var(--mw-on-accent)" },
        paper: { bg: "var(--mw-paper)", fg: "var(--mw-foreground)" },
    }[tone];
    const rotate = tilt === "left" ? "-2.5deg" : tilt === "right" ? "2.5deg" : "0deg";
    return (_jsx("span", { className: `mw-ui-zine-sticker ${className}`.trim(), style: {
            display: "inline-flex",
            alignItems: "center",
            padding: "0.3rem 0.7rem",
            background: colors.bg,
            color: colors.fg,
            border: "2px solid var(--mw-border-strong)",
            fontFamily: "var(--mw-font-display)",
            fontSize: "0.82rem",
            letterSpacing: "0.06em",
            transform: `rotate(${rotate})`,
            boxShadow: "3px 3px 0 0 var(--mw-border-strong)",
        }, children: children }));
}
export function GrungeDivider({ label, tone = "magenta", className = "", }) {
    const accent = tone === "cyan"
        ? "var(--mw-cyan)"
        : tone === "yellow"
            ? "var(--mw-yellow)"
            : tone === "ink"
                ? "var(--mw-border-strong)"
                : "var(--mw-magenta)";
    return (_jsxs("div", { role: "separator", className: `mw-ui-grunge-divider ${className}`.trim(), style: {
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            margin: "0.35rem 0",
        }, children: [_jsx("span", { style: { flex: 1, height: "2px", background: accent } }), label ? (_jsx("span", { style: {
                    fontFamily: "var(--mw-font-display)",
                    fontSize: "0.75rem",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    padding: "0.15rem 0.55rem",
                    border: `1.5px solid ${accent}`,
                }, children: label })) : null, _jsx("span", { style: { flex: 1, height: "2px", background: accent } })] }));
}
export function GrungeCanvas({ intensity = "medium", surface = "paper", scratches = false, children, className = "", }) {
    const bg = surface === "ink"
        ? "var(--mw-night)"
        : surface === "paper"
            ? "var(--mw-paper)"
            : "var(--mw-surface)";
    const fg = surface === "ink" ? "var(--mw-moon)" : "var(--mw-foreground)";
    return (_jsx("div", { className: `mw-ui-grunge-canvas ${className}`.trim(), "data-intensity": intensity, "data-scratches": scratches ? "true" : "false", style: {
            padding: "1rem",
            border: "2px solid var(--mw-border-strong)",
            background: bg,
            color: fg,
            boxShadow: "var(--mw-shadow-ink)",
            backgroundImage: scratches
                ? "repeating-linear-gradient(-25deg, var(--mw-halftone-dot) 0 2px, transparent 2px 10px)"
                : undefined,
        }, children: children }));
}
export function MangaPanel({ surface = "ink", accent = "magenta", actionLines = false, badge, fx = "auto", children, className = "", }) {
    const pfx = useComponentPixelFx({
        kind: "effects",
        variant: accent,
        fx,
        placement: "background",
    });
    const bg = surface === "ink"
        ? "var(--mw-night)"
        : surface === "paper"
            ? "var(--mw-paper)"
            : "var(--mw-surface)";
    const fg = surface === "ink" ? "var(--mw-moon)" : "var(--mw-foreground)";
    const accentColor = accent === "cyan"
        ? "var(--mw-cyan)"
        : accent === "yellow"
            ? "var(--mw-yellow)"
            : "var(--mw-magenta)";
    return (_jsxs("section", { className: cn("mw-ui-manga-panel", className), ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            padding: "1.1rem",
            border: `2.5px solid ${accentColor}`,
            background: bg,
            color: fg,
            boxShadow: `5px 5px 0 0 ${accentColor}`,
            display: "grid",
            gap: "0.75rem",
        }, children: [pfx.layer, actionLines ? _jsx(SpeedLines, { count: 14 }) : null, badge ? _jsx("div", { style: { position: "relative", zIndex: 2 }, children: badge }) : null, _jsx("div", { style: { position: "relative", zIndex: 2 }, children: children })] }));
}
export function LiveIndicator({ active = true, label = "LIVE", variant = "default", className = "", }) {
    const dotColor = active
        ? variant === "on-air"
            ? "var(--mw-magenta)"
            : "var(--mw-success)"
        : "var(--mw-muted-foreground)";
    return (_jsxs("span", { className: `mw-ui-live-indicator ${className}`.trim(), "data-active": active ? "true" : "false", style: {
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            padding: "0.2rem 0.55rem",
            border: "1.5px solid var(--mw-border-strong)",
            background: "var(--mw-surface)",
            color: "var(--mw-foreground)",
            fontSize: "0.74rem",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
        }, children: [_jsx("span", { "aria-hidden": "true", style: {
                    width: "0.5rem",
                    height: "0.5rem",
                    borderRadius: "999px",
                    background: dotColor,
                } }), _jsx("span", { children: label })] }));
}
export function SpeedLines({ count = 16, className = "", }) {
    const safeCount = Math.max(4, Math.min(48, count));
    const lines = Array.from({ length: safeCount }, (_, i) => (i * 360) / safeCount);
    return (_jsx("svg", { viewBox: "0 0 200 200", "aria-hidden": "true", className: `mw-ui-speed-lines ${className}`.trim(), style: {
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            opacity: 0.22,
        }, preserveAspectRatio: "none", children: lines.map((angle) => {
            const rad = (angle * Math.PI) / 180;
            const x1 = 100 + Math.cos(rad) * 35;
            const y1 = 100 + Math.sin(rad) * 35;
            const x2 = 100 + Math.cos(rad) * 145;
            const y2 = 100 + Math.sin(rad) * 145;
            return (_jsx("line", { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: "currentColor", strokeWidth: "1.5" }, angle));
        }) }));
}
export function InkUnderline({ className = "" }) {
    return (_jsx("svg", { viewBox: "0 0 120 12", width: "120", height: "12", "aria-hidden": "true", className: `mw-ui-ink-underline ${className}`.trim(), style: { display: "block", color: "var(--mw-magenta)" }, fill: "none", children: _jsx("path", { d: "M2 8c28-5 74-5 116-1", stroke: "currentColor", strokeWidth: "3", strokeLinecap: "round" }) }));
}
export function SignalOrbit({ className = "", children, ...rest }) {
    return (_jsx("div", { className: `mw-ui-signal-orbit ${className}`.trim(), style: {
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.45rem 0.7rem",
            border: "1.5px dashed var(--mw-border-strong)",
            ...rest.style,
        }, ...rest, children: children }));
}
export { SpeechBubble } from "./speech-bubble.js";
export function LoadingProgress({ label = "Loading", className = "", }) {
    return (_jsx("div", { role: "progressbar", "aria-label": label, "aria-busy": "true", className: `mw-ui-loading-progress ${className}`.trim(), style: {
            height: "0.5rem",
            width: "100%",
            border: "1px solid var(--mw-border-strong)",
            background: "var(--mw-surface-muted)",
            overflow: "hidden",
        }, children: _jsx("div", { style: {
                width: "45%",
                height: "100%",
                background: "var(--mw-magenta)",
            } }) }));
}
export function LoadingSpinner({ className = "" }) {
    return (_jsx("span", { "aria-hidden": "true", className: `mw-ui-loading-spinner ${className}`.trim(), style: {
            display: "inline-block",
            width: "0.9rem",
            height: "0.9rem",
            borderRadius: "999px",
            border: "2px solid currentColor",
            borderTopColor: "transparent",
            animation: "mw-spin 0.8s linear infinite",
        } }));
}





