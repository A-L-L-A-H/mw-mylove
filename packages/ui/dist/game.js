"use client";
`nimport { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { getCharacterById } from "./characters.js";
import { Button } from "./components/button.js";
import { Badge } from "./components/badge.js";
import { CartoonRig } from "./cartoon.js";
import { PixelFxComponentLayer, usePixelFxBurst } from "./pixelfx.js";
import { resolveComponentPixelFx } from "./pixelfx-registry.js";
const GAUGE_COLORS = {
    hp: "var(--mw-destructive)",
    mp: "var(--mw-cyan)",
    xp: "var(--mw-yellow)",
    shield: "var(--mw-violet)",
    stamina: "var(--mw-success)",
};
export function StatGauge({ label, value, max = 100, tone = "hp", segments = 1, fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const pct = Math.max(0, Math.min(100, Math.round((value / Math.max(1, max)) * 100)));
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("stat-gauge", tone);
    return (_jsxs("div", { className: `mw-ui-stat-gauge ${className}`.trim(), "data-tone": tone, "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: { display: "grid", gap: "0.3rem", width: "100%" }, children: [_jsxs("div", { style: {
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                }, children: [_jsx("span", { children: label }), _jsxs("span", { style: { fontFamily: "var(--mw-font-mono)" }, children: [value, "/", max] })] }), _jsxs("div", { role: "progressbar", "aria-label": label, "aria-valuenow": value, "aria-valuemin": 0, "aria-valuemax": max, style: {
                    position: "relative",
                    height: "0.85rem",
                    border: "2px solid var(--mw-ink)",
                    background: "var(--mw-surface-muted)",
                    overflow: "hidden",
                }, children: [_jsx("div", { style: {
                            width: `${pct}%`,
                            height: "100%",
                            background: GAUGE_COLORS[tone],
                            transition: "width 180ms ease",
                        } }), fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "inline" })) : null, segments > 1 ? (_jsx("div", { "aria-hidden": "true", style: {
                            position: "absolute",
                            inset: 0,
                            zIndex: 2,
                            display: "grid",
                            gridTemplateColumns: `repeat(${segments}, 1fr)`,
                            pointerEvents: "none",
                        }, children: Array.from({ length: segments }, (_, i) => (_jsx("span", { style: {
                                borderRight: i < segments - 1
                                    ? "1.5px solid color-mix(in srgb, var(--mw-night) 45%, transparent)"
                                    : undefined,
                            } }, i))) })) : null] })] }));
}
export function BossHealthBar({ characterId, hp, maxHp, phases = 3, stagger = 0, broken = false, fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const boss = getCharacterById(characterId);
    const clampedStagger = Math.max(0, Math.min(100, stagger));
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("boss-health-bar");
    return (_jsxs("section", { className: `mw-ui-boss-health-bar ${className}`.trim(), "data-broken": broken ? "true" : "false", "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            overflow: "hidden",
            display: "grid",
            gap: "0.55rem",
            padding: "0.9rem 1rem",
            border: "2.5px solid var(--mw-border-strong)",
            background: "var(--mw-night-raised)",
            color: "var(--mw-moon)",
            boxShadow: broken
                ? "4px 4px 0 0 var(--mw-yellow)"
                : "4px 4px 0 0 var(--mw-magenta)",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: broken ? "empire-yellow" : resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: broken || hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("div", { style: {
                    position: "relative",
                    zIndex: 2,
                    display: "grid",
                    gap: "0.55rem",
                }, children: [_jsxs("div", { style: {
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "0.5rem",
                        }, children: [_jsxs("div", { children: [_jsx("strong", { style: {
                                            fontFamily: "var(--mw-font-display)",
                                            fontSize: "1.15rem",
                                            letterSpacing: "0.05em",
                                        }, children: boss?.name ?? characterId }), boss?.title ? (_jsx("small", { style: { marginLeft: "0.5rem", opacity: 0.78 }, children: boss.title })) : null] }), _jsx("div", { style: { display: "flex", alignItems: "center", gap: "0.4rem" }, children: _jsx(Badge, { size: "sm", variant: broken ? "warning" : "destructive", children: broken ? "STAGGER BROKEN!" : `${phases} PHASES` }) })] }), _jsx(StatGauge, { label: "BOSS HP", value: hp, max: maxHp, tone: "hp", segments: phases }), _jsx(StatGauge, { label: "STAGGER", value: clampedStagger, max: 100, tone: "xp" })] })] }));
}
export function LootRevealCard({ characterId, revealed, onRevealChange, fx = "auto", className = "", }) {
    const [hovered, setHovered] = useState(false);
    const burst = usePixelFxBurst();
    const prevRevealedRef = useRef(revealed);
    const profile = getCharacterById(characterId);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("loot-reveal-card", profile?.rarity);
    useEffect(() => {
        if (!prevRevealedRef.current && revealed && fxEnabled) {
            burst.trigger();
        }
        prevRevealedRef.current = revealed;
    }, [revealed, fxEnabled, burst]);
    return (_jsxs("div", { className: `mw-ui-loot-reveal-card ${className}`.trim(), "data-revealed": revealed ? "true" : "false", "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            overflow: "hidden",
            display: "grid",
            gap: "0.65rem",
            padding: "0.9rem",
            border: "2px solid var(--mw-border-strong)",
            background: revealed ? "var(--mw-surface)" : "var(--mw-night-raised)",
            color: revealed ? "var(--mw-foreground)" : "var(--mw-moon)",
            boxShadow: "var(--mw-shadow-ink)",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: !burst.active, active: burst.active || hovered, speed: resolvedFx.speed, seed: resolvedFx.seed + burst.triggerKey, lightK: resolvedFx.lightK, triggerKey: burst.triggerKey, placement: burst.active ? "burst" : "background", onComplete: burst.active ? burst.handleComplete : undefined })) : null, _jsx("div", { style: { position: "relative", zIndex: 2 }, children: revealed && profile ? (_jsxs("div", { style: { display: "flex", alignItems: "center", gap: "0.8rem" }, children: [_jsx(CartoonRig, { characterId: profile.id, mood: "happy", size: "sm", breathing: false }), _jsxs("div", { style: { display: "grid", gap: "0.2rem" }, children: [_jsxs(Badge, { size: "sm", variant: profile.rarity === "mythic" || profile.rarity === "legendary"
                                        ? "magenta"
                                        : "cyan", children: [profile.rarity.toUpperCase(), " \u00B7 ", profile.element.toUpperCase()] }), _jsx("strong", { children: profile.name }), _jsxs("small", { style: { color: "var(--mw-muted-foreground)" }, children: [profile.title, " \u00B7 ", profile.codename] })] })] })) : (_jsxs("div", { style: {
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.75rem",
                    }, children: [_jsxs("div", { children: [_jsx("strong", { style: { display: "block" }, children: "Sealed Signal Capsule" }), _jsx("small", { style: { opacity: 0.78 }, children: "Click reveal to inspect summoned roster character." })] }), _jsx(Button, { size: "sm", variant: "magenta", onClick: () => onRevealChange?.(true), children: "Reveal" })] })) })] }));
}
export function SkillTreeGraph({ title = "Skill Tree", availablePoints, nodes, onUnlockNode, className = "", }) {
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    return (_jsxs("section", { className: `mw-ui-skill-tree ${className}`.trim(), style: {
            display: "grid",
            gap: "0.75rem",
            padding: "1rem",
            border: "2px solid var(--mw-border-strong)",
            background: "var(--mw-surface)",
        }, children: [_jsxs("div", { style: {
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.5rem",
                }, children: [_jsx("strong", { style: { fontFamily: "var(--mw-font-display)", fontSize: "1.05rem" }, children: title }), _jsxs(Badge, { variant: "magenta", size: "sm", children: [availablePoints, " SP Available"] })] }), _jsxs("div", { style: {
                    position: "relative",
                    minHeight: "17rem",
                    border: "1.5px solid var(--mw-border)",
                    background: "var(--mw-surface-muted)",
                    overflow: "hidden",
                }, children: [_jsx("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true", style: {
                            position: "absolute",
                            inset: 0,
                            width: "100%",
                            height: "100%",
                            pointerEvents: "none",
                        }, children: nodes.flatMap((node) => (node.requires ?? []).map((reqId) => {
                            const parent = nodeMap.get(reqId);
                            if (!parent)
                                return null;
                            const active = parent.state === "unlocked" && node.state !== "locked";
                            return (_jsx("line", { x1: parent.x, y1: parent.y, x2: node.x, y2: node.y, stroke: active ? "var(--mw-magenta)" : "var(--mw-border)", strokeWidth: active ? "1.6" : "0.9" }, `${reqId}-${node.id}`));
                        })) }), nodes.map((node) => {
                        const canUnlock = node.state === "available" && availablePoints >= node.cost;
                        return (_jsxs("button", { type: "button", disabled: !canUnlock, title: node.summary, onClick: () => onUnlockNode?.(node), style: {
                                position: "absolute",
                                left: `${node.x}%`,
                                top: `${node.y}%`,
                                transform: "translate(-50%, -50%)",
                                padding: "0.35rem 0.6rem",
                                border: node.state === "unlocked"
                                    ? "2px solid var(--mw-magenta)"
                                    : canUnlock
                                        ? "2px solid var(--mw-cyan)"
                                        : "1.5px solid var(--mw-border)",
                                background: node.state === "unlocked"
                                    ? "var(--mw-magenta)"
                                    : "var(--mw-surface)",
                                color: node.state === "unlocked"
                                    ? "var(--mw-on-magenta)"
                                    : "var(--mw-foreground)",
                                opacity: node.state === "locked" ? 0.55 : 1,
                                cursor: canUnlock ? "pointer" : "default",
                                fontSize: "0.74rem",
                                fontWeight: 700,
                                boxShadow: "2px 2px 0 0 var(--mw-ink)",
                                whiteSpace: "nowrap",
                            }, children: [node.label, " (", node.cost, " SP)"] }, node.id));
                    })] })] }));
}
export function DialogueBox({ speaker, children, }) {
    return (_jsxs("div", { style: {
            padding: "0.85rem 1rem",
            border: "2px solid var(--mw-ink)",
            background: "var(--mw-surface)",
            boxShadow: "var(--mw-shadow-ink)",
        }, children: [_jsx("strong", { style: { display: "block", marginBottom: "0.25rem", color: "var(--mw-magenta)" }, children: speaker }), _jsx("div", { children: children })] }));
}
export function InventoryGrid({ items, }) {
    return (_jsx("div", { style: {
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(6.5rem, 1fr))",
            gap: "0.5rem",
        }, children: items.map((item) => (_jsxs("div", { style: {
                padding: "0.55rem",
                border: "1.5px solid var(--mw-border)",
                background: "var(--mw-surface)",
                fontSize: "0.78rem",
                fontWeight: 600,
            }, children: [item.label, " ", typeof item.count === "number" ? `×${item.count}` : ""] }, item.id))) }));
}
export function ActionHotbar({ slots, onTrigger, }) {
    return (_jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: "0.4rem" }, children: slots.map((slot) => (_jsxs(Button, { size: "xs", variant: "outline", onClick: () => onTrigger?.(slot.id), children: ["[", slot.key, "] ", slot.label] }, slot.id))) }));
}
export function ComboCounter({ count, fx = "auto", }) {
    const burst = usePixelFxBurst();
    const prevCountRef = useRef(count);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("combo-counter");
    useEffect(() => {
        if (prevCountRef.current !== count && fxEnabled) {
            burst.trigger();
        }
        prevCountRef.current = count;
    }, [count, fxEnabled, burst]);
    return (_jsxs("div", { className: "mw-ui-combo-counter", "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", style: {
            position: "relative",
            overflow: "hidden",
            display: "inline-flex",
            alignItems: "baseline",
            gap: "0.35rem",
            padding: "0.3rem 0.7rem",
            background: "var(--mw-magenta)",
            color: "var(--mw-on-magenta)",
            fontFamily: "var(--mw-font-display)",
            border: "2px solid var(--mw-ink)",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: false, active: burst.active, speed: resolvedFx.speed, seed: resolvedFx.seed + burst.triggerKey, lightK: resolvedFx.lightK, triggerKey: burst.triggerKey, placement: "burst", onComplete: burst.handleComplete })) : null, _jsx("span", { style: { position: "relative", zIndex: 2, fontSize: "1.45rem" }, children: count }), _jsx("span", { style: { position: "relative", zIndex: 2, fontSize: "0.78rem" }, children: "HITS" })] }));
}
export function RadialMenu({ items, onSelect, }) {
    return (_jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: "0.4rem" }, children: items.map((item) => (_jsx(Button, { size: "xs", variant: "outline", onClick: () => onSelect?.(item.id), children: item.label }, item.id))) }));
}
export function TurnOrderStrip({ characterIds, activeIndex = 0, }) {
    return (_jsx("div", { style: { display: "flex", gap: "0.45rem", flexWrap: "wrap" }, children: characterIds.map((id, i) => {
            const char = getCharacterById(id);
            return (_jsxs(Badge, { variant: i === activeIndex ? "magenta" : "default", size: "sm", children: [i + 1, ". ", char?.name ?? id] }, `${id}-${i}`));
        }) }));
}
export function AchievementToast({ title, subtitle, fx = "auto", }) {
    const [hovered, setHovered] = useState(false);
    const fxEnabled = fx !== false;
    const resolvedFx = resolveComponentPixelFx("achievement-toast");
    return (_jsxs("div", { role: "status", className: "mw-ui-achievement-toast", "data-pixelfx": fxEnabled ? resolvedFx.effectId : "none", "data-pixelfx-ready": "true", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), style: {
            position: "relative",
            overflow: "hidden",
            padding: "0.65rem 0.9rem",
            border: "2px solid var(--mw-yellow)",
            background: "var(--mw-night-raised)",
            color: "var(--mw-moon)",
        }, children: [fxEnabled ? (_jsx(PixelFxComponentLayer, { effectId: resolvedFx.effectId, paletteId: resolvedFx.paletteId, layer: resolvedFx.layer, loop: true, active: hovered, speed: resolvedFx.speed, seed: resolvedFx.seed, lightK: resolvedFx.lightK, placement: "background" })) : null, _jsxs("div", { style: { position: "relative", zIndex: 2 }, children: [_jsxs("strong", { style: { display: "block" }, children: ["\u2605 ", title] }), subtitle ? _jsx("small", { style: { opacity: 0.8 }, children: subtitle }) : null] })] }));
}
export function TacticalRadar({ blips = 3, }) {
    return (_jsxs("svg", { viewBox: "0 0 80 80", width: "72", height: "72", "aria-label": `Tactical radar with ${blips} blips`, children: [_jsx("circle", { cx: "40", cy: "40", r: "36", fill: "var(--mw-night)", stroke: "var(--mw-cyan)", strokeWidth: "2" }), _jsx("circle", { cx: "40", cy: "40", r: "22", fill: "none", stroke: "var(--mw-cyan)", strokeOpacity: "0.4" }), _jsx("line", { x1: "40", y1: "4", x2: "40", y2: "76", stroke: "var(--mw-cyan)", strokeOpacity: "0.35" }), _jsx("line", { x1: "4", y1: "40", x2: "76", y2: "40", stroke: "var(--mw-cyan)", strokeOpacity: "0.35" }), _jsx("circle", { cx: "52", cy: "28", r: "3", fill: "var(--mw-magenta)" }), blips > 1 ? _jsx("circle", { cx: "28", cy: "48", r: "3", fill: "var(--mw-yellow)" }) : null, blips > 2 ? _jsx("circle", { cx: "46", cy: "56", r: "2.5", fill: "var(--mw-cyan)" }) : null] }));
}
export function useGamepadNavigation(onDirection) {
    const [connected, setConnected] = useState(false);
    useEffect(() => {
        const onConnect = () => setConnected(true);
        const onDisconnect = () => setConnected(false);
        window.addEventListener("gamepadconnected", onConnect);
        window.addEventListener("gamepaddisconnected", onDisconnect);
        return () => {
            window.removeEventListener("gamepadconnected", onConnect);
            window.removeEventListener("gamepaddisconnected", onDisconnect);
        };
    }, [onDirection]);
    return { connected };
}





