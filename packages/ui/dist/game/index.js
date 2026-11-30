"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState, } from "react";
import { cn } from "../lib/cn.js";
import { getCharacterById } from "../lib/character-registry.js";
import { AnimeCharacterSvg } from "../cartoon/anime-avatar.js";
import { clampUnit, useMotion } from "../motion/index.js";
export { AchievementBadge, QuestCard, RewardPanel, } from "../components/quest-card.js";
export { AchievementToast, BossHealthBar, LootRevealCard, TurnOrderStrip, } from "./boss-hud.js";
export { SkillTreeGraph, TacticalRadar, } from "./tactical.js";
export const StatGauge = forwardRef(function StatGauge({ label, value, max, tone = "hp", variant = "straight", segments = 10, lowThreshold = 0.25, showNumbers = true, trailDelayMs = 260, className, ...props }, ref) {
    const { reducedMotion } = useMotion();
    const safeMax = Math.max(1, max);
    const clamped = Math.min(safeMax, Math.max(0, value));
    const ratio = clampUnit(clamped / safeMax);
    const [trailRatio, setTrailRatio] = useState(ratio);
    const [hitFlash, setHitFlash] = useState(false);
    const prevRef = useRef(clamped);
    useEffect(() => {
        const prev = prevRef.current;
        prevRef.current = clamped;
        if (clamped < prev && !reducedMotion) {
            setHitFlash(true);
            const flashTimer = window.setTimeout(() => setHitFlash(false), 180);
            const trailTimer = window.setTimeout(() => setTrailRatio(ratio), trailDelayMs);
            return () => {
                window.clearTimeout(flashTimer);
                window.clearTimeout(trailTimer);
            };
        }
        setTrailRatio(ratio);
        return undefined;
    }, [clamped, ratio, reducedMotion, trailDelayMs]);
    const isCritical = ratio > 0 && ratio <= lowThreshold;
    return (_jsxs("div", { ref: ref, "data-slot": "stat-gauge", "data-tone": tone, "data-variant": variant, "data-critical": isCritical ? "true" : "false", "data-hit": hitFlash ? "true" : "false", "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-game-gauge", className), ...props, children: [_jsxs("div", { className: "mw-ui-game-gauge-header", children: [_jsx("span", { className: "mw-ui-game-gauge-label", children: label }), showNumbers ? (_jsxs("span", { className: "mw-ui-game-gauge-numbers", children: [Math.round(clamped), " / ", Math.round(safeMax)] })) : null] }), _jsxs("div", { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": safeMax, "aria-valuenow": Math.round(clamped), className: "mw-ui-game-gauge-track", children: [_jsx("div", { className: "mw-ui-game-gauge-trail", style: { width: `${Math.round(trailRatio * 1000) / 10}%` } }), _jsx("div", { className: "mw-ui-game-gauge-fill", style: { width: `${Math.round(ratio * 1000) / 10}%` } }), variant === "segmented" ? (_jsx("div", { className: "mw-ui-game-gauge-segments", "aria-hidden": "true", children: Array.from({ length: Math.max(2, segments) }).map((_, idx) => (_jsx("span", { className: "mw-ui-game-gauge-segment" }, idx))) })) : null] })] }));
});
StatGauge.displayName = "StatGauge";
export const DialogueBox = forwardRef(function DialogueBox({ characterId, speaker, roleTitle, text, portrait, charsPerSec = 42, instant = false, choices, onChoiceSelect, onAdvance, onTypingProgress, advanceLabel = "Continue", className, ...props }, ref) {
    const { reducedMotion, triggerSfx } = useMotion();
    const profile = getCharacterById(characterId);
    const resolvedSpeaker = speaker ?? profile?.name ?? "Speaker";
    const resolvedRole = roleTitle ?? profile?.title;
    const skipTyping = instant || reducedMotion || charsPerSec <= 0;
    const [visibleChars, setVisibleChars] = useState(skipTyping ? text.length : 0);
    const [autoMode, setAutoMode] = useState(false);
    const isTyping = visibleChars < text.length;
    useEffect(() => {
        setVisibleChars(skipTyping ? text.length : 0);
    }, [text, skipTyping]);
    useEffect(() => {
        onTypingProgress?.(visibleChars, visibleChars < text.length);
    }, [visibleChars, text.length, onTypingProgress]);
    useEffect(() => {
        if (!isTyping)
            return;
        const stepMs = Math.max(12, Math.round(1000 / Math.max(1, charsPerSec)));
        const timer = window.setTimeout(() => {
            setVisibleChars((prev) => {
                const next = Math.min(text.length, prev + 1);
                if (next % 3 === 0)
                    triggerSfx("dialogue-blip", profile?.voicePitch ?? 1);
                return next;
            });
        }, stepMs);
        return () => window.clearTimeout(timer);
    }, [
        isTyping,
        visibleChars,
        text.length,
        charsPerSec,
        profile?.voicePitch,
        triggerSfx,
    ]);
    useEffect(() => {
        if (!autoMode ||
            isTyping ||
            !onAdvance ||
            (choices && choices.length > 0))
            return;
        const timer = window.setTimeout(() => onAdvance(), 1400);
        return () => window.clearTimeout(timer);
    }, [autoMode, isTyping, onAdvance, choices]);
    const handlePrimaryAction = useCallback(() => {
        if (isTyping) {
            setVisibleChars(text.length);
            return;
        }
        triggerSfx("click-soft");
        onAdvance?.();
    }, [isTyping, text.length, onAdvance, triggerSfx]);
    const resolvedPortrait = portrait ??
        (characterId ? (_jsx(AnimeCharacterSvg, { characterId: characterId, mood: profile?.defaultMood ?? "neutral", phoneme: isTyping ? "wide" : "closed" })) : null);
    return (_jsxs("section", { ref: ref, "aria-label": `Dialogue from ${resolvedSpeaker}`, "data-slot": "dialogue-box", "data-typing": isTyping ? "true" : "false", className: cn("mw-ui-game-dialogue", className), ...props, children: [resolvedPortrait ? (_jsx("div", { className: "mw-ui-game-dialogue-portrait", children: resolvedPortrait })) : null, _jsxs("div", { className: "mw-ui-game-dialogue-body", children: [_jsxs("div", { className: "mw-ui-game-dialogue-head", children: [_jsxs("div", { className: "mw-ui-game-dialogue-speaker-wrap", children: [_jsx("span", { className: "mw-ui-game-dialogue-speaker", children: resolvedSpeaker }), resolvedRole ? (_jsx("span", { className: "mw-ui-game-dialogue-role", children: resolvedRole })) : null] }), _jsxs("div", { className: "mw-ui-game-dialogue-controls", children: [_jsxs("button", { type: "button", className: "mw-ui-game-mini-btn", "aria-pressed": autoMode, onClick: () => setAutoMode((prev) => !prev), children: ["Auto ", autoMode ? "ON" : "OFF"] }), isTyping ? (_jsx("button", { type: "button", className: "mw-ui-game-mini-btn", onClick: () => setVisibleChars(text.length), children: "Skip" })) : null] })] }), _jsxs("p", { className: "mw-ui-game-dialogue-text", "aria-live": "polite", children: [text.slice(0, visibleChars), isTyping ? (_jsx("span", { "aria-hidden": "true", className: "mw-ui-game-dialogue-caret" })) : null] }), !isTyping && choices && choices.length > 0 ? (_jsx("div", { className: "mw-ui-game-dialogue-choices", role: "group", "aria-label": "Dialogue choices", children: choices.map((choice, idx) => (_jsxs("button", { type: "button", disabled: choice.disabled, className: "mw-ui-game-choice-btn", onClick: () => {
                                triggerSfx("toggle-pop");
                                onChoiceSelect?.(choice);
                            }, children: [_jsx("span", { className: "mw-ui-game-choice-index", children: idx + 1 }), _jsx("span", { children: choice.label }), choice.hint ? (_jsx("small", { className: "mw-ui-game-choice-hint", children: choice.hint })) : null] }, choice.id))) })) : onAdvance ? (_jsx("div", { className: "mw-ui-game-dialogue-footer", children: _jsxs("button", { type: "button", className: "mw-ui-game-advance-btn", onClick: handlePrimaryAction, children: [_jsx("span", { children: isTyping ? "Reveal" : advanceLabel }), _jsx("span", { "aria-hidden": "true", className: "mw-ui-game-advance-arrow", children: "\u25B8" })] }) })) : null] })] }));
});
DialogueBox.displayName = "DialogueBox";
export const FloatingCombatText = forwardRef(function FloatingCombatText({ events, className, ...props }, ref) {
    const { reducedMotion } = useMotion();
    return (_jsx("div", { ref: ref, "aria-live": "polite", "data-slot": "floating-combat-text", "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-game-combat-layer", className), ...props, children: events.map((evt) => (_jsx("span", { "data-tone": evt.tone ?? "damage", className: "mw-ui-game-combat-pop", style: {
                left: `${evt.xPercent ?? 50}%`,
                top: `${evt.yPercent ?? 40}%`,
            }, children: evt.text }, evt.id))) }));
});
FloatingCombatText.displayName = "FloatingCombatText";
export const InventoryGrid = forwardRef(function InventoryGrid({ items, columns = 4, onActivate, ariaLabel = "Inventory slots", className, style, ...props }, ref) {
    const { triggerSfx } = useMotion();
    return (_jsx("div", { ref: ref, role: "group", "aria-label": ariaLabel, "data-slot": "inventory-grid", className: cn("mw-ui-game-inventory", className), style: {
            ...style,
            "--mw-grid-cols": String(Math.max(1, columns)),
        }, ...props, children: items.map((item) => {
            const cooling = (item.cooldownProgress ?? 0) > 0;
            const pct = Math.round(clampUnit(item.cooldownProgress ?? 0) * 100);
            return (_jsxs("button", { type: "button", disabled: item.disabled || cooling, "data-rarity": item.rarity ?? "common", "data-active": item.active ? "true" : "false", "data-cooling": cooling ? "true" : "false", "aria-label": `${item.label}${item.hotkey ? ` (Key ${item.hotkey})` : ""}${cooling && item.cooldownSeconds
                    ? `, ${item.cooldownSeconds.toFixed(1)}s cooldown`
                    : ""}`, className: "mw-ui-game-slot", onClick: () => {
                    triggerSfx("click-soft");
                    onActivate?.(item);
                }, children: [item.hotkey ? (_jsx("span", { className: "mw-ui-game-slot-key", children: item.hotkey })) : null, _jsx("span", { className: "mw-ui-game-slot-icon", "aria-hidden": "true", children: item.icon ?? item.label.slice(0, 2).toUpperCase() }), _jsx("span", { className: "mw-ui-game-slot-label", children: item.label }), typeof item.count === "number" ? (_jsxs("span", { className: "mw-ui-game-slot-count", children: ["\u00D7", item.count] })) : null, cooling ? (_jsx("span", { "aria-hidden": "true", className: "mw-ui-game-slot-cooldown", style: { height: `${pct}%` }, children: item.cooldownSeconds
                            ? `${item.cooldownSeconds.toFixed(1)}s`
                            : null })) : null] }, item.id));
        }) }));
});
InventoryGrid.displayName = "InventoryGrid";
export const ActionHotbar = forwardRef(function ActionHotbar({ items, columns, ariaLabel = "Action hotbar", className, ...props }, ref) {
    return (_jsx(InventoryGrid, { ref: ref, items: items, columns: columns ?? items.length, ariaLabel: ariaLabel, className: cn("mw-ui-game-hotbar", className), ...props }));
});
ActionHotbar.displayName = "ActionHotbar";
export function resolveComboTier(count) {
    if (count >= 25)
        return "SSS";
    if (count >= 16)
        return "SS";
    if (count >= 10)
        return "S";
    if (count >= 6)
        return "A";
    if (count >= 3)
        return "B";
    return "C";
}
export const ComboCounter = forwardRef(function ComboCounter({ count, label = "CHAIN", decayProgress = 1, className, ...props }, ref) {
    const tier = resolveComboTier(count);
    return (_jsxs("div", { ref: ref, role: "status", "aria-live": "polite", "data-slot": "combo-counter", "data-tier": tier, "data-active": count > 0 ? "true" : "false", className: cn("mw-ui-game-combo", className), ...props, children: [_jsxs("div", { className: "mw-ui-game-combo-top", children: [_jsx("span", { className: "mw-ui-game-combo-tier", children: tier }), _jsxs("span", { className: "mw-ui-game-combo-count", children: ["\u00D7", count] }, count), _jsx("span", { className: "mw-ui-game-combo-label", children: label })] }), _jsx("div", { className: "mw-ui-game-combo-bar", "aria-hidden": "true", children: _jsx("div", { className: "mw-ui-game-combo-fill", style: { width: `${Math.round(clampUnit(decayProgress) * 100)}%` } }) })] }));
});
ComboCounter.displayName = "ComboCounter";
export const RadialMenu = forwardRef(function RadialMenu({ options, activeId, onSelect, centerLabel = "ACT", className, ...props }, ref) {
    const { triggerSfx } = useMotion();
    const radius = 64;
    return (_jsxs("div", { ref: ref, role: "group", "aria-label": "Radial quick actions", "data-slot": "radial-menu", className: cn("mw-ui-game-radial", className), ...props, children: [_jsx("span", { className: "mw-ui-game-radial-center", children: centerLabel }), options.map((opt, idx) => {
                const angle = (idx / Math.max(1, options.length)) * Math.PI * 2 - Math.PI / 2;
                const x = Math.round(Math.cos(angle) * radius);
                const y = Math.round(Math.sin(angle) * radius);
                const isSelected = activeId === opt.id;
                return (_jsxs("button", { type: "button", "aria-pressed": isSelected, "data-active": isSelected ? "true" : "false", className: "mw-ui-game-radial-btn", style: { transform: `translate(${x}px, ${y}px)` }, onClick: () => {
                        triggerSfx("toggle-pop");
                        onSelect?.(opt);
                    }, children: [_jsx("span", { children: opt.label }), opt.badge ? _jsx("small", { children: opt.badge }) : null] }, opt.id));
            })] }));
});
RadialMenu.displayName = "RadialMenu";
export const InputPromptBadge = forwardRef(function InputPromptBadge({ input, platform = "keyboard", actionLabel, className, ...props }, ref) {
    return (_jsxs("kbd", { ref: ref, "data-slot": "input-prompt-badge", "data-platform": platform, className: cn("mw-ui-game-prompt", className), ...props, children: [_jsx("span", { className: "mw-ui-game-prompt-key", children: input }), actionLabel ? (_jsx("span", { className: "mw-ui-game-prompt-action", children: actionLabel })) : null] }));
});
InputPromptBadge.displayName = "InputPromptBadge";
export function useGamepadNavigation({ itemCount, initialIndex = 0, enabled = true, onConfirm, }) {
    const [activeIndex, setActiveIndex] = useState(itemCount > 0 ? Math.min(itemCount - 1, Math.max(0, initialIndex)) : 0);
    const move = useCallback((delta) => {
        if (itemCount <= 0)
            return;
        setActiveIndex((prev) => (prev + delta + itemCount) % itemCount);
    }, [itemCount]);
    const handleKeyDown = useCallback((event) => {
        if (!enabled || itemCount <= 0)
            return;
        if (event.key === "ArrowDown" ||
            event.key === "ArrowRight" ||
            event.key === "s" ||
            event.key === "d") {
            event.preventDefault?.();
            move(1);
        }
        else if (event.key === "ArrowUp" ||
            event.key === "ArrowLeft" ||
            event.key === "w" ||
            event.key === "a") {
            event.preventDefault?.();
            move(-1);
        }
        else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault?.();
            onConfirm?.(activeIndex);
        }
    }, [enabled, itemCount, move, onConfirm, activeIndex]);
    return useMemo(() => ({ activeIndex, setActiveIndex, move, handleKeyDown }), [activeIndex, move, handleKeyDown]);
}
export const GameTitleScreen = forwardRef(function GameTitleScreen({ title, subtitle, menuItems, onSelectItem, footerPrompt = "PRESS ENTER OR CLICK TO START", className, ...props }, ref) {
    const { triggerSfx } = useMotion();
    const nav = useGamepadNavigation({
        itemCount: menuItems.length,
        onConfirm: (idx) => {
            const item = menuItems[idx];
            if (item) {
                triggerSfx("level-up");
                onSelectItem(item.id);
            }
        },
    });
    return (_jsxs("section", { ref: ref, tabIndex: 0, onKeyDown: nav.handleKeyDown, "data-slot": "game-title-screen", className: cn("mw-ui-game-title-screen", className), ...props, children: [_jsxs("div", { className: "mw-ui-game-title-head", children: [_jsx("h3", { className: "mw-ui-game-title-heading", children: title }), subtitle ? _jsx("p", { className: "mw-ui-game-title-sub", children: subtitle }) : null] }), _jsx("div", { className: "mw-ui-game-title-menu", role: "menu", "aria-label": `${title} menu`, children: menuItems.map((item, idx) => (_jsxs("button", { type: "button", role: "menuitem", "data-active": nav.activeIndex === idx ? "true" : "false", className: "mw-ui-game-title-btn", onMouseEnter: () => nav.setActiveIndex(idx), onClick: () => {
                        nav.setActiveIndex(idx);
                        triggerSfx("level-up");
                        onSelectItem(item.id);
                    }, children: [_jsx("span", { "aria-hidden": "true", className: "mw-ui-game-title-cursor", children: "\u25B6" }), _jsx("span", { children: item.label })] }, item.id))) }), _jsx("p", { className: "mw-ui-game-title-footer", children: footerPrompt })] }));
});
GameTitleScreen.displayName = "GameTitleScreen";
export const PauseMenuOverlay = forwardRef(function PauseMenuOverlay({ open, title = "PAUSED", onResume, onRestart, children, className, ...props }, ref) {
    if (!open)
        return null;
    return (_jsx("div", { ref: ref, role: "dialog", "aria-modal": "true", "aria-label": title, "data-slot": "pause-menu-overlay", className: cn("mw-ui-game-pause", className), ...props, children: _jsxs("div", { className: "mw-ui-game-pause-card", children: [_jsx("h4", { className: "mw-ui-game-pause-title", children: title }), children, _jsxs("div", { className: "mw-ui-game-pause-actions", children: [_jsx("button", { type: "button", className: "mw-ui-button", "data-variant": "default", onClick: onResume, children: "Resume" }), onRestart ? (_jsx("button", { type: "button", className: "mw-ui-button", "data-variant": "outline", onClick: onRestart, children: "Restart" })) : null] })] }) }));
});
PauseMenuOverlay.displayName = "PauseMenuOverlay";




