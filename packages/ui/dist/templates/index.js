"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useState } from "react";
import { Badge } from "../components/badge.js";
import { Button } from "../components/button.js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, } from "../components/card.js";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger, } from "../components/sheet.js";
import { Tabs, TabsContent, TabsList, TabsTrigger, } from "../components/tabs.js";
import { AnimatedNumber, KineticText, MarqueeRibbon, PageTransitionCurtain, ScrollReveal, StaggerGroup, StateMorphButton, useMotion, } from "../motion/index.js";
export { CartoonStudioTemplate, GameBattleTemplate } from "./battle-arena.js";
export function WebLandingTemplate() {
    const { triggerSfx } = useMotion();
    const [ctaStatus, setCtaStatus] = useState("idle");
    const [curtainVariant, setCurtainVariant] = useState("ink-wipe");
    const [curtainActive, setCurtainActive] = useState(false);
    const handleLaunch = useCallback(() => {
        setCtaStatus("loading");
        window.setTimeout(() => {
            setCtaStatus("success");
            triggerSfx("success-chime");
            window.setTimeout(() => setCtaStatus("idle"), 1600);
        }, 650);
    }, [triggerSfx]);
    const previewCurtain = useCallback((variant) => {
        setCurtainVariant(variant);
        setCurtainActive(true);
        triggerSfx("drawer-whoosh");
        window.setTimeout(() => setCurtainActive(false), 680);
    }, [triggerSfx]);
    return (_jsxs("div", { className: "mw-ui-template-shell", "data-testid": "template-web-landing", children: [_jsx(PageTransitionCurtain, { active: curtainActive, variant: curtainVariant, label: "SCENE SHIFT" }), _jsx("header", { className: "mw-ui-template-hero", children: _jsxs("div", { className: "mw-ui-template-hero-copy", children: [_jsx(Badge, { variant: "magenta", size: "sm", children: "WEB MOTION TEMPLATE" }), _jsx("h3", { className: "mw-ui-template-hero-title", children: _jsx(KineticText, { text: "SHIP LIVING INTERFACES", variant: "stamp-drop", splitBy: "word" }) }), _jsx("p", { className: "mw-ui-template-hero-lead", children: "Zero-Tailwind animated hero built with KineticText, StaggerGroup, MarqueeRibbon, and accessible reduced-motion fallbacks." }), _jsxs("div", { className: "mw-ui-template-actions", children: [_jsx(StateMorphButton, { status: ctaStatus, idleLabel: "Deploy Starter", loadingLabel: "Deploying\u2026", successLabel: "Live on Edge", onClick: handleLaunch }), _jsx(Button, { size: "sm", variant: "outline", onClick: () => previewCurtain("ink-wipe"), children: "Ink Wipe Transition" }), _jsx(Button, { size: "sm", variant: "outline", onClick: () => previewCurtain("iris-circle"), children: "Iris Transition" })] })] }) }), _jsx(MarqueeRibbon, { items: [
                    "SPRING PHYSICS",
                    "12FPS CARTOON EASING",
                    "ZERO TAILWIND CSS",
                    "WCAG AA CONTRAST",
                    "SSR READY",
                    "GAME & WEBTEMPLATES",
                ] }), _jsx(ScrollReveal, { preset: "slide-snap", children: _jsxs(StaggerGroup, { preset: "pop-in", className: "mw-ui-template-bento", children: [_jsxs(Card, { variant: "elevated", children: [_jsxs(CardHeader, { children: [_jsx(CardTitle, { children: "01 \u00B7 Kinetic Typography" }), _jsx(CardDescription, { children: "Word or character stagger with intact screen-reader label." })] }), _jsx(CardContent, { children: _jsx(KineticText, { text: "FRAME BY FRAME", variant: "wave-bounce", splitBy: "word" }) })] }), _jsxs(Card, { variant: "elevated", children: [_jsxs(CardHeader, { children: [_jsx(CardTitle, { children: "02 \u00B7 Motion Profiles" }), _jsx(CardDescription, { children: "Switch off, subtle, expressive, or cartoon scale globally." })] }), _jsx(CardContent, { children: _jsx(Badge, { variant: "cyan", size: "sm", children: "Respects prefers-reduced-motion" }) })] }), _jsxs(Card, { variant: "elevated", children: [_jsxs(CardHeader, { children: [_jsx(CardTitle, { children: "03 \u00B7 Audio Ready" }), _jsx(CardDescription, { children: "Procedural WebAudio cues opt-in with zero external MP3s." })] }), _jsx(CardContent, { children: _jsx(Badge, { variant: "success", size: "sm", children: "13 Built-in SFX Presets" }) })] })] }) })] }));
}
export function AppCommandTemplate() {
    const { triggerSfx } = useMotion();
    const [revenue, setRevenue] = useState(48290);
    const [activeUsers, setActiveUsers] = useState(1428);
    const [latencyMs, setLatencyMs] = useState(34);
    const [syncStatus, setSyncStatus] = useState("idle");
    const [tasks, setTasks] = useState([
        { id: "t1", title: "Publish @moonwitness/ui v1.0.0", status: "Ready" },
        {
            id: "t2",
            title: "Verify multi-genre skin contrast matrix",
            status: "Passed",
        },
        { id: "t3", title: "Sync W3C design token artifacts", status: "Synced" },
    ]);
    const simulatePulse = useCallback(() => {
        triggerSfx("coin-pickup");
        setRevenue((v) => v + 640);
        setActiveUsers((v) => v + 19);
        setLatencyMs((v) => (v <= 24 ? 38 : v - 4));
    }, [triggerSfx]);
    const runSync = useCallback(() => {
        setSyncStatus("loading");
        window.setTimeout(() => {
            setSyncStatus("success");
            triggerSfx("success-chime");
            setTasks((prev) => [
                {
                    id: `t-${Date.now()}`,
                    title: `Synced release snapshot #${prev.length + 1}`,
                    status: "Live",
                },
                ...prev.slice(0, 3),
            ]);
            window.setTimeout(() => setSyncStatus("idle"), 1400);
        }, 550);
    }, [triggerSfx]);
    return (_jsxs("div", { className: "mw-ui-template-shell", "data-testid": "template-app-command", children: [_jsxs("div", { className: "mw-ui-template-app-bar", children: [_jsxs("div", { children: [_jsx(Badge, { variant: "cyan", size: "sm", children: "APP / SAAS MOTION SHELL" }), _jsx("h3", { className: "mw-ui-template-section-title", children: "Command Workspace" })] }), _jsxs("div", { className: "mw-ui-template-actions", children: [_jsx(Button, { size: "sm", variant: "outline", onClick: simulatePulse, children: "Simulate Live Tick" }), _jsx(StateMorphButton, { status: syncStatus, idleLabel: "Sync Workspace", loadingLabel: "Syncing\u2026", successLabel: "Synced", onClick: runSync }), _jsxs(Sheet, { children: [_jsx(SheetTrigger, { asChild: true, children: _jsx(Button, { size: "sm", variant: "default", children: "Open Inspector" }) }), _jsxs(SheetContent, { "data-side": "right", children: [_jsxs(SheetHeader, { children: [_jsx(SheetTitle, { children: "Workspace Inspector" }), _jsx(SheetDescription, { children: "Standalone CSS Sheet drawer with zero Tailwind dependency and smooth slide motion." })] }), _jsxs("div", { className: "mw-ui-template-inspector-body", children: [_jsxs("p", { children: ["Active sessions: ", activeUsers] }), _jsxs("p", { children: ["Current p95 latency: ", latencyMs, " ms"] })] })] })] })] })] }), _jsxs(StaggerGroup, { preset: "pop-in", className: "mw-ui-template-kpi-grid", children: [_jsx(Card, { variant: "elevated", children: _jsxs(CardHeader, { children: [_jsx(CardDescription, { children: "Monthly Recurring" }), _jsx(CardTitle, { children: _jsx(AnimatedNumber, { value: revenue, prefix: "$" }) })] }) }), _jsx(Card, { variant: "elevated", children: _jsxs(CardHeader, { children: [_jsx(CardDescription, { children: "Active Operators" }), _jsx(CardTitle, { children: _jsx(AnimatedNumber, { value: activeUsers }) })] }) }), _jsx(Card, { variant: "elevated", children: _jsxs(CardHeader, { children: [_jsx(CardDescription, { children: "Edge Latency" }), _jsx(CardTitle, { children: _jsx(AnimatedNumber, { value: latencyMs, suffix: " ms" }) })] }) })] }), _jsxs(Tabs, { defaultValue: "queue", children: [_jsxs(TabsList, { children: [_jsxs(TabsTrigger, { value: "queue", children: ["Dispatch Queue (", tasks.length, ")"] }), _jsx(TabsTrigger, { value: "telemetry", children: "Motion Telemetry" })] }), _jsx(TabsContent, { value: "queue", children: _jsx("ul", { className: "mw-ui-template-list", children: tasks.map((task) => (_jsxs("li", { className: "mw-ui-template-list-item", children: [_jsx("span", { children: task.title }), _jsx(Badge, { size: "sm", variant: "success", children: task.status })] }, task.id))) }) }), _jsx(TabsContent, { value: "telemetry", children: _jsx("p", { className: "mw-ui-template-hero-lead", children: "All numeric KPI counters, tabs, and overlays honor global MotionProfile and prefers-reduced-motion automatically." }) })] })] }));
}




