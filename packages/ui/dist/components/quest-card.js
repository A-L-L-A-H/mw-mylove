"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Badge } from "./badge.js";
import { Progress } from "./progress.js";
import { PixelFxComponentLayer } from "../pixelfx.js";
import { resolveComponentPixelFx } from "../pixelfx-registry.js";
export function RewardPanel({ title, entries = [], fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("quest-card");
    return (_jsxs("section", { className: `mw-ui-reward-panel ${className}`.trim(), "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            overflow: "hidden",
            display: "grid",
            gap: "0.65rem",
            padding: "1rem",
            border: "2px solid var(--mw-border-strong)",
            background: "var(--mw-surface)",
            boxShadow: "var(--mw-shadow-ink)",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("div", { style: {
                    position: "relative",
                    zIndex: 2,
                    display: "grid",
                    gap: "0.5rem",
                }, children: [_jsx("strong", { style: { fontSize: "0.95rem" }, children: title }), _jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: "0.4rem" }, children: entries.map((entry) => (_jsx(Badge, { variant: entry.rarity === "legendary"
                                ? "magenta"
                                : entry.rarity === "epic"
                                    ? "magenta"
                                    : entry.rarity === "rare"
                                        ? "magenta"
                                        : "default", size: "sm", children: entry.icon ? _jsx("span", { children: entry.icon }) : entry.label }, entry.id))) })] })] }));
}
export function QuestCard({ title, description, completedSteps, totalSteps, status = "active", rewardLabel, fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const pct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("quest-card", status);
    return (_jsxs("article", { className: `mw-ui-quest-card ${className}`.trim(), "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            overflow: "hidden",
            display: "grid",
            gap: "0.65rem",
            padding: "1rem",
            border: "2px solid var(--mw-border-strong)",
            background: "var(--mw-surface)",
            boxShadow: "var(--mw-shadow-ink)",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("div", { style: {
                    position: "relative",
                    zIndex: 2,
                    display: "grid",
                    gap: "0.65rem",
                }, children: [_jsxs("div", { style: {
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "0.5rem",
                        }, children: [_jsx("strong", { style: { fontSize: "1rem" }, children: title }), _jsxs(Badge, { variant: status === "completed" ? "success" : "magenta", size: "sm", children: [status.toUpperCase(), " \u00B7 ", completedSteps, "/", totalSteps] })] }), description ? (_jsx("p", { style: { margin: 0, fontSize: "0.85rem", color: "var(--mw-muted-foreground)" }, children: description })) : null, _jsx(Progress, { value: pct, variant: "magenta", size: "md", label: title }), rewardLabel ? (_jsx("small", { style: { color: "var(--mw-muted-foreground)", fontWeight: 600 }, children: rewardLabel })) : null] })] }));
}
export function AchievementBadge({ title, rank, unlocked = true, fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false && unlocked;
    const resolvedFx = resolveComponentPixelFx("achievement-toast");
    return (_jsxs("div", { className: `mw-ui-achievement-badge ${className}`.trim(), "data-unlocked": unlocked ? "true" : "false", "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            overflow: "hidden",
            display: "inline-flex",
            alignItems: "center",
            gap: "0.6rem",
            padding: "0.55rem 0.85rem",
            border: "2px solid var(--mw-border-strong)",
            background: unlocked ? "var(--mw-surface)" : "var(--mw-surface-muted)",
            opacity: unlocked ? 1 : 0.6,
            boxShadow: unlocked ? "var(--mw-shadow-ink)" : "none",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsx("span", { "aria-hidden": "true", style: {
                    position: "relative",
                    zIndex: 2,
                    width: "2rem",
                    height: "2rem",
                    display: "grid",
                    placeItems: "center",
                    background: unlocked ? "var(--mw-yellow)" : "var(--mw-border)",
                    color: "var(--mw-on-accent)",
                    fontWeight: 800,
                    border: "1.5px solid var(--mw-ink)",
                }, children: unlocked ? "★" : "🔒" }), _jsxs("div", { style: { position: "relative", zIndex: 2, display: "grid" }, children: [_jsx("strong", { style: { fontSize: "0.86rem" }, children: title }), _jsxs("small", { style: { fontSize: "0.74rem", color: "var(--mw-muted-foreground)" }, children: [rank ?? "Badge", " \u00B7 ", unlocked ? "Unlocked" : "Locked"] })] })] }));
}





