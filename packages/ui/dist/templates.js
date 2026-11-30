"use client";
`nimport { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Badge } from "./components/badge.js";
import { Button } from "./components/button.js";
import { Card, CardContent, CardHeader, CardTitle } from "./components/card.js";
import { KineticText } from "./motion.js";
import { ActionHotbar, BossHealthBar, ComboCounter, StatGauge, TurnOrderStrip, } from "./game.js";
import { CartoonRig, EpisodeTitleCard, OnomatopoeiaSFX, StoryboardPlayer, } from "./cartoon.js";
export function WebLandingTemplate() {
    return (_jsxs("div", { style: {
            display: "grid",
            gap: "1rem",
            padding: "1.25rem",
            background: "var(--mw-background)",
            border: "1.5px solid var(--mw-border)",
        }, children: [_jsxs("div", { style: { display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }, children: [_jsx(Badge, { variant: "magenta", size: "sm", children: "WEB LANDING STARTER" }), _jsxs("div", { style: { display: "flex", gap: "0.5rem" }, children: [_jsx(Button, { size: "xs", variant: "outline", children: "Docs" }), _jsx(Button, { size: "xs", variant: "default", children: "Launch" })] })] }), _jsxs("div", { style: { display: "grid", gap: "0.55rem" }, children: [_jsx(KineticText, { text: "BUILD DISTINCTIVE INTERFACES", splitBy: "word" }), _jsx("p", { style: { margin: 0, maxWidth: "40rem", color: "var(--mw-muted-foreground)", fontSize: "0.9rem" }, children: "Shared design tokens, accessible primitives, and expressive motion packed into one cohesive starter layout." })] }), _jsx("div", { style: {
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))",
                    gap: "0.75rem",
                }, children: [
                    ["Tokens", "Multi-skin & Genre DNA"],
                    ["Motion", "12 deterministic easing curves"],
                    ["A11y", "Keyboard & contrast verified"],
                ].map(([title, copy]) => (_jsxs(Card, { padding: "sm", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: title }) }), _jsx(CardContent, { children: _jsx("small", { style: { color: "var(--mw-muted-foreground)" }, children: copy }) })] }, title))) })] }));
}
export function AppCommandTemplate() {
    const [activeTab, setActiveTab] = useState("queue");
    return (_jsxs("div", { style: {
            display: "grid",
            gap: "0.9rem",
            padding: "1.15rem",
            background: "var(--mw-background)",
            border: "1.5px solid var(--mw-border)",
        }, children: [_jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }, children: [_jsx("strong", { style: { fontFamily: "var(--mw-font-display)", fontSize: "1.15rem" }, children: "APP COMMAND SHELL" }), _jsxs("div", { style: { display: "flex", gap: "0.35rem" }, children: [_jsx(Button, { size: "xs", variant: activeTab === "queue" ? "default" : "outline", onClick: () => setActiveTab("queue"), children: "Review Queue" }), _jsx(Button, { size: "xs", variant: activeTab === "releases" ? "default" : "outline", onClick: () => setActiveTab("releases"), children: "Releases" })] })] }), _jsxs("div", { style: {
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(13rem, 1fr))",
                    gap: "0.75rem",
                }, children: [_jsxs(Card, { padding: "sm", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: activeTab === "queue" ? "Active Specimens" : "Release Channel" }) }), _jsx(CardContent, { children: _jsx("strong", { style: { fontSize: "1.5rem" }, children: activeTab === "queue" ? "34" : "v1.0.0-rc.1" }) })] }), _jsxs(Card, { padding: "sm", children: [_jsx(CardHeader, { children: _jsx(CardTitle, { children: "Gate Health" }) }), _jsx(CardContent, { children: _jsx(Badge, { variant: "success", size: "sm", children: "ALL GATES PASSING" }) })] })] })] }));
}
export function GameBattleTemplate() {
    const [bossHp, setBossHp] = useState(290);
    const [combo, setCombo] = useState(4);
    return (_jsxs("div", { style: {
            display: "grid",
            gap: "0.9rem",
            padding: "1.1rem",
            background: "var(--mw-night-raised)",
            color: "var(--mw-moon)",
            border: "2px solid var(--mw-border-strong)",
        }, children: [_jsx(BossHealthBar, { characterId: "lord-null", hp: bossHp, maxHp: 380, phases: 3, stagger: Math.min(100, combo * 14), broken: combo * 14 >= 100 }), _jsxs("div", { style: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }, children: [_jsx(TurnOrderStrip, { characterIds: ["kuro-signal", "vesper-ink", "rocksoul-witness", "lord-null"], activeIndex: 0 }), _jsx(ComboCounter, { count: combo })] }), _jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(12rem, 1fr))", gap: "0.75rem" }, children: [_jsx(StatGauge, { label: "KURO HP", value: 88, max: 100, tone: "hp", segments: 4 }), _jsx(StatGauge, { label: "SIGNAL MP", value: 72, max: 100, tone: "mp", segments: 4 })] }), _jsx(ActionHotbar, { slots: [
                    { id: "slash", key: "1", label: "Signal Slash" },
                    { id: "guard", key: "2", label: "Ink Guard" },
                    { id: "reset", key: "R", label: "Reset Boss" },
                ], onTrigger: (id) => {
                    if (id === "slash") {
                        setBossHp((hp) => Math.max(0, hp - 34));
                        setCombo((c) => c + 1);
                    }
                    else if (id === "reset") {
                        setBossHp(380);
                        setCombo(1);
                    }
                } })] }));
}
export function CartoonStudioTemplate() {
    return (_jsxs("div", { style: {
            display: "grid",
            gap: "0.9rem",
            padding: "1.1rem",
            background: "var(--mw-background)",
            border: "1.5px solid var(--mw-border)",
        }, children: [_jsx(EpisodeTitleCard, { episode: "ACT 01 \u00B7 STUDIO", title: "MOONWITNESS SIGNAL" }), _jsxs("div", { style: {
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "1rem",
                }, children: [_jsx(CartoonRig, { characterId: "kuro-signal", mood: "happy", emote: "sparkle", size: "md" }), _jsx(CartoonRig, { characterId: "vesper-ink", mood: "determined", size: "md" }), _jsx(OnomatopoeiaSFX, { text: "ZAP!!", tone: "electric", tiltDeg: -6 })] }), _jsx(StoryboardPlayer, {})] }));
}





