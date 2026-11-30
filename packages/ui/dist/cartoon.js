"use client";
`nimport { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { getCharacterById } from "./characters.js";
import { Button } from "./components/button.js";
import { Badge } from "./components/badge.js";
import { PixelFxComponentLayer } from "./pixelfx.js";
import { resolveComponentPixelFx } from "./pixelfx-registry.js";
const RIG_SIZES = { sm: 58, md: 92, lg: 136 };
export function CartoonRig({ characterId, name, mood = "neutral", pose = "idle", emote, size = "md", squashTrigger = 0, breathing = true, fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const profile = getCharacterById(characterId);
    const dim = RIG_SIZES[size];
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("cartoon-rig", emote);
    const primary = profile?.palette.primary ?? "var(--mw-magenta)";
    const accent = profile?.palette.accent ?? "var(--mw-cyan)";
    const hair = profile?.palette.hair ?? "var(--mw-night)";
    const eyeStyle = mood === "happy"
        ? "M36 46 Q41 40 46 46 M54 46 Q59 40 64 46"
        : mood === "angry"
            ? "M36 42 L46 46 M64 42 L54 46"
            : mood === "ko"
                ? "M37 42 L45 50 M45 42 L37 50 M55 42 L63 50 M63 42 L55 50"
                : null;
    const mouthPath = mood === "happy"
        ? "M42 60 Q50 69 58 60"
        : mood === "surprised"
            ? "M46 61 A4 5 0 1 0 54 61 A4 5 0 1 0 46 61"
            : mood === "angry"
                ? "M42 65 Q50 58 58 65"
                : mood === "determined"
                    ? "M43 62 L57 60"
                    : mood === "ko"
                        ? "M44 64 Q50 60 56 64"
                        : "M44 62 Q50 65 56 62";
    const poseTransform = pose === "attack"
        ? "rotate(-7deg) translateX(4px)"
        : pose === "hurt"
            ? "rotate(8deg) translateX(-4px)"
            : pose === "victory"
                ? "translateY(-4px) scale(1.04)"
                : "none";
    return (_jsxs("div", { className: `mw-ui-cartoon-rig ${className}`.trim(), "data-character-id": characterId, "data-mood": mood, "data-pose": pose, "data-squash": squashTrigger, "data-breathing": breathing ? "true" : "false", "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", "aria-label": `${name ?? profile?.name ?? characterId} rig (${mood})`, onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            display: "inline-grid",
            placeItems: "center",
            width: `${dim}px`,
            height: `${dim}px`,
            transform: poseTransform,
            transition: "transform 160ms ease",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: Boolean(emote) || hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("svg", { viewBox: "0 0 100 100", width: dim, height: dim, style: { position: "relative", zIndex: 2 }, children: [_jsx("rect", { x: "6", y: "6", width: "88", height: "88", rx: "14", fill: primary, fillOpacity: "0.16", stroke: primary, strokeWidth: "3" }), _jsx("path", { d: "M22 44 C22 18, 78 18, 78 44 L82 64 L18 64 Z", fill: hair, stroke: "var(--mw-anime-ink)", strokeWidth: "2.5" }), _jsx("circle", { cx: "50", cy: "52", r: "22", fill: "var(--mw-anime-face)", stroke: "var(--mw-anime-ink)", strokeWidth: "2.5" }), _jsx("path", { d: "M28 38 Q50 28 72 38", fill: "none", stroke: accent, strokeWidth: "4.5", strokeLinecap: "round" }), eyeStyle ? (_jsx("path", { d: eyeStyle, fill: "none", stroke: "var(--mw-anime-ink)", strokeWidth: "3", strokeLinecap: "round" })) : (_jsxs(_Fragment, { children: [_jsx("circle", { cx: "41", cy: "48", r: "3.4", fill: "var(--mw-anime-ink)" }), _jsx("circle", { cx: "59", cy: "48", r: "3.4", fill: "var(--mw-anime-ink)" }), _jsx("circle", { cx: "42", cy: "46.8", r: "1.1", fill: "var(--mw-anime-highlight)" }), _jsx("circle", { cx: "60", cy: "46.8", r: "1.1", fill: "var(--mw-anime-highlight)" })] })), _jsx("path", { d: mouthPath, fill: "none", stroke: "var(--mw-anime-ink)", strokeWidth: "2.6", strokeLinecap: "round" }), _jsx("path", { d: "M26 88 C28 74, 72 74, 74 88 Z", fill: primary, stroke: "var(--mw-anime-ink)", strokeWidth: "2.5" })] }), emote ? _jsx(AnimeEmoteBubble, { kind: emote }) : null] }));
}
export function AnimeEmoteBubble({ kind, }) {
    const symbolMap = {
        sparkle: "✦",
        sweatdrop: "💧",
        anger: "💢",
        shock: "⚡",
        exclaim: "!!",
        question: "?",
    };
    return (_jsx("span", { "aria-hidden": "true", className: "mw-ui-anime-emote", "data-emote": kind, style: {
            position: "absolute",
            top: "-0.35rem",
            right: "-0.35rem",
            zIndex: 3,
            padding: "0.1rem 0.35rem",
            background: "var(--mw-yellow)",
            color: "var(--mw-on-accent)",
            border: "1.5px solid var(--mw-border-strong)",
            fontSize: "0.75rem",
            fontWeight: 800,
            boxShadow: "2px 2px 0 0 var(--mw-border-strong)",
        }, children: symbolMap[kind] }));
}
export function OnomatopoeiaSFX({ text, tone = "impact", tiltDeg = -8, fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("onomatopoeia", tone);
    const palette = {
        impact: {
            bg: "var(--mw-magenta)",
            fg: "var(--mw-on-magenta)",
            stroke: "var(--mw-border-strong)",
        },
        electric: {
            bg: "var(--mw-cyan)",
            fg: "var(--mw-on-accent)",
            stroke: "var(--mw-border-strong)",
        },
        speed: {
            bg: "var(--mw-yellow)",
            fg: "var(--mw-on-accent)",
            stroke: "var(--mw-border-strong)",
        },
        comic: {
            bg: "var(--mw-paper)",
            fg: "var(--mw-ink)",
            stroke: "var(--mw-magenta)",
        },
    };
    const colors = palette[tone];
    return (_jsxs("span", { className: `mw-ui-onomatopoeia ${className}`.trim(), "data-tone": tone, "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            overflow: "hidden",
            display: "inline-block",
            padding: "0.3rem 0.8rem",
            background: colors.bg,
            color: colors.fg,
            border: `2.5px solid ${colors.stroke}`,
            fontFamily: "var(--mw-font-brush)",
            fontSize: "1.35rem",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            transform: `rotate(${tiltDeg}deg)`,
            boxShadow: `4px 4px 0 0 ${colors.stroke}`,
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsx("span", { style: { position: "relative", zIndex: 2 }, children: text })] }));
}
export function SmearFrame({ active = false, direction = "right", children, }) {
    return (_jsx("div", { className: "mw-ui-smear-frame", "data-active": active ? "true" : "false", style: {
            display: "inline-block",
            transform: active
                ? `skewX(${direction === "right" ? -12 : 12}deg) scaleX(1.08)`
                : "none",
            filter: active
                ? "drop-shadow(-6px 0 0 color-mix(in srgb, var(--mw-magenta) 45%, transparent))"
                : undefined,
            transition: "transform 90ms ease-out",
        }, children: children }));
}
export function ImpactFlash({ active = false }) {
    if (!active)
        return null;
    return (_jsx("div", { "aria-hidden": "true", className: "mw-ui-impact-flash", style: {
            position: "absolute",
            inset: 0,
            background: "color-mix(in srgb, var(--mw-moon) 72%, transparent)",
            pointerEvents: "none",
            zIndex: 9,
        } }));
}
export function AnimeCutIn({ active, characterId, onDismiss, fx = "auto", }) {
    const profile = getCharacterById(characterId);
    if (!active || !profile)
        return null;
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("anime-cut-in");
    return (_jsxs("div", { role: "status", className: "mw-ui-anime-cut-in", "data-character-id": profile.id, "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", style: {
            position: "relative",
            overflow: "hidden",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.85rem",
            padding: "0.85rem 1.1rem",
            border: `2.5px solid ${profile.palette.accent}`,
            background: `linear-gradient(115deg, var(--mw-night) 0%, ${profile.palette.primary} 100%)`,
            color: "var(--mw-moon)",
            boxShadow: "5px 5px 0 0 var(--mw-night)",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: active, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("div", { style: {
                    position: "relative",
                    zIndex: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                }, children: [_jsx(CartoonRig, { characterId: profile.id, mood: "determined", pose: "attack", size: "sm", breathing: false }), _jsxs("div", { style: { display: "grid", gap: "0.15rem" }, children: [_jsx("small", { style: { letterSpacing: "0.1em", opacity: 0.9 }, children: profile.ultimate.jpCallout }), _jsxs("strong", { style: {
                                    fontFamily: "var(--mw-font-display)",
                                    fontSize: "1.25rem",
                                    letterSpacing: "0.04em",
                                }, children: [profile.name.toUpperCase(), " \u2014 ", profile.ultimate.name] }), _jsxs("span", { style: { fontSize: "0.82rem", opacity: 0.9 }, children: ["\u201C", profile.ultimate.quote, "\u201D"] })] })] }), onDismiss ? (_jsx("div", { style: { position: "relative", zIndex: 2 }, children: _jsx(Button, { size: "xs", variant: "outline", onClick: onDismiss, children: "Dismiss" }) })) : null] }));
}
export function StoryboardPlayer({ frames, }) {
    const safeFrames = frames ?? [
        { id: "01", title: "Beat 1 · Establishing", note: "Moon City rooftop skyline." },
        { id: "02", title: "Beat 2 · Cut-In", note: "Kuro Signal locks the beacon." },
        { id: "03", title: "Beat 3 · Impact", note: "Halftone burst into title card." },
    ];
    const [idx, setIdx] = useState(0);
    const [playing, setPlaying] = useState(false);
    useEffect(() => {
        if (!playing || safeFrames.length <= 1)
            return;
        const timer = window.setInterval(() => {
            setIdx((i) => (i + 1) % safeFrames.length);
        }, 1200);
        return () => window.clearInterval(timer);
    }, [playing, safeFrames.length]);
    const current = safeFrames[idx] ?? safeFrames[0];
    return (_jsxs("div", { style: {
            display: "grid",
            gap: "0.6rem",
            padding: "0.85rem",
            border: "1.5px solid var(--mw-border-strong)",
            background: "var(--mw-surface)",
        }, children: [_jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [_jsxs(Badge, { size: "sm", variant: "cyan", children: ["FRAME ", current.id] }), _jsxs("div", { style: { display: "flex", gap: "0.35rem" }, children: [_jsx(Button, { size: "xs", variant: playing ? "magenta" : "default", onClick: () => setPlaying((p) => !p), children: playing ? "Pause" : "Play" }), _jsx(Button, { size: "xs", variant: "outline", disabled: idx === 0, onClick: () => setIdx((i) => Math.max(0, i - 1)), children: "Prev" }), _jsx(Button, { size: "xs", variant: "outline", disabled: idx >= safeFrames.length - 1, onClick: () => setIdx((i) => Math.min(safeFrames.length - 1, i + 1)), children: "Next" })] })] }), _jsx("strong", { children: current.title }), _jsx("p", { style: { margin: 0, fontSize: "0.84rem", color: "var(--mw-muted-foreground)" }, children: current.note })] }));
}
export function VisualNovelStage({ characterId = "kuro-signal", dialogue = "Keep the signal clear and grounded.", }) {
    const profile = getCharacterById(characterId);
    return (_jsxs("div", { style: {
            display: "flex",
            alignItems: "center",
            gap: "0.9rem",
            padding: "0.9rem",
            border: "2px solid var(--mw-border-strong)",
            background: "var(--mw-surface)",
        }, children: [_jsx(CartoonRig, { characterId: characterId, size: "sm" }), _jsxs("div", { children: [_jsx("strong", { style: { display: "block" }, children: profile?.name ?? characterId }), _jsx("p", { style: { margin: "0.2rem 0 0", fontSize: "0.86rem" }, children: dialogue })] })] }));
}
export function EpisodeTitleCard({ episode = "EPISODE 01", title = "SIGNAL IN THE SHADOW", fx = "auto", }) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("episode-title-card");
    return (_jsxs("div", { className: "mw-ui-episode-title-card", "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            overflow: "hidden",
            padding: "1rem 1.2rem",
            border: "2.5px solid var(--mw-border-strong)",
            background: "var(--mw-night)",
            color: "var(--mw-moon)",
            boxShadow: "4px 4px 0 0 var(--mw-magenta)",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("div", { style: { position: "relative", zIndex: 2 }, children: [_jsx("small", { style: { color: "var(--mw-cyan)", letterSpacing: "0.12em" }, children: episode }), _jsx("h4", { style: {
                            margin: "0.25rem 0 0",
                            fontFamily: "var(--mw-font-display)",
                            fontSize: "1.45rem",
                        }, children: title })] })] }));
}
export function useLipSync(active) {
    const [open, setOpen] = useState(false);
    useEffect(() => {
        if (!active) {
            setOpen(false);
            return;
        }
        const timer = window.setInterval(() => setOpen((o) => !o), 150);
        return () => window.clearInterval(timer);
    }, [active]);
    return open;
}





