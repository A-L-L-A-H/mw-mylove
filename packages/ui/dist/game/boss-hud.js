"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useEffect, useRef, useState, } from "react";
import { cn } from "../lib/cn.js";
import { getCharacterById } from "../lib/character-registry.js";
import { BossSkullIcon } from "../icons/boss-skull.js";
import { TrophyCrownIcon } from "../icons/trophy-crown.js";
import { AnimeCharacterSvg } from "../cartoon/anime-avatar.js";
import { clampUnit, useMotion } from "../motion/index.js";
export const BossHealthBar = forwardRef(function BossHealthBar({ characterId = "lord-null", name, title, hp, maxHp, phases = 3, stagger = 0, broken = false, className, ...props }, ref) {
    const { reducedMotion, triggerSfx } = useMotion();
    const profile = getCharacterById(characterId);
    const safeMax = Math.max(1, maxHp);
    const clampedHp = Math.min(safeMax, Math.max(0, hp));
    const safePhases = Math.max(1, Math.min(5, Math.round(phases)));
    const phaseSize = safeMax / safePhases;
    const remainingPhases = clampedHp <= 0 ? 0 : Math.ceil(clampedHp / phaseSize);
    const currentPhaseHp = clampedHp <= 0 ? 0 : clampedHp - (remainingPhases - 1) * phaseSize;
    const currentPhaseRatio = clampUnit(currentPhaseHp / phaseSize);
    const staggerPct = Math.round(clampUnit(stagger / 100) * 100);
    const [phaseBreakFlash, setPhaseBreakFlash] = useState(false);
    const prevPhaseRef = useRef(remainingPhases);
    useEffect(() => {
        const prev = prevPhaseRef.current;
        prevPhaseRef.current = remainingPhases;
        if (remainingPhases < prev && !reducedMotion) {
            setPhaseBreakFlash(true);
            triggerSfx("boss-break");
            const timer = window.setTimeout(() => setPhaseBreakFlash(false), 360);
            return () => window.clearTimeout(timer);
        }
        return undefined;
    }, [remainingPhases, reducedMotion, triggerSfx]);
    const resolvedName = name ?? profile?.name ?? "ECLIPSE OVERLORD";
    const resolvedTitle = title ?? profile?.title ?? "Multi-Phase Raid Boss";
    return (_jsxs("section", { ref: ref, "aria-label": `${resolvedName} boss status`, "data-slot": "boss-health-bar", "data-phase": remainingPhases, "data-broken": broken ? "true" : "false", "data-phase-flash": phaseBreakFlash ? "true" : "false", className: cn("mw-ui-boss-hud", className), ...props, children: [_jsx("div", { className: "mw-ui-boss-hud-portrait", children: _jsx(AnimeCharacterSvg, { characterId: characterId, mood: clampedHp <= 0 ? "ko" : broken ? "surprised" : "angry", phoneme: phaseBreakFlash ? "wide" : "closed" }) }), _jsxs("div", { className: "mw-ui-boss-hud-main", children: [_jsxs("div", { className: "mw-ui-boss-hud-head", children: [_jsxs("div", { className: "mw-ui-boss-hud-ident", children: [_jsx(BossSkullIcon, { size: 16, "aria-hidden": "true" }), _jsx("strong", { className: "mw-ui-boss-hud-name", children: resolvedName }), _jsx("span", { className: "mw-ui-boss-hud-title", children: resolvedTitle })] }), _jsxs("div", { className: "mw-ui-boss-hud-phases", "aria-label": `Phase ${remainingPhases} of ${safePhases}`, children: [Array.from({ length: safePhases }).map((_, idx) => (_jsx("span", { className: "mw-ui-boss-phase-pip", "data-filled": idx < remainingPhases ? "true" : "false" }, idx))), _jsxs("span", { className: "mw-ui-boss-hp-readout", children: [Math.round(clampedHp), " / ", Math.round(safeMax)] })] })] }), _jsxs("div", { role: "progressbar", "aria-label": `${resolvedName} HP`, "aria-valuemin": 0, "aria-valuemax": safeMax, "aria-valuenow": Math.round(clampedHp), className: "mw-ui-boss-hp-track", children: [remainingPhases > 1 ? (_jsx("div", { className: "mw-ui-boss-hp-underlay", "aria-hidden": "true" })) : null, _jsx("div", { className: "mw-ui-boss-hp-fill", style: { width: `${Math.round(currentPhaseRatio * 1000) / 10}%` } })] }), _jsxs("div", { className: "mw-ui-boss-stagger-row", children: [_jsx("span", { className: "mw-ui-boss-stagger-label", children: broken ? "STAGGER BREAK!" : "STAGGER" }), _jsx("div", { className: "mw-ui-boss-stagger-track", "aria-hidden": "true", children: _jsx("div", { className: "mw-ui-boss-stagger-fill", style: { width: `${staggerPct}%` } }) }), _jsxs("span", { className: "mw-ui-boss-stagger-pct", children: [staggerPct, "%"] })] })] })] }));
});
BossHealthBar.displayName = "BossHealthBar";
export const TurnOrderStrip = forwardRef(function TurnOrderStrip({ entries, activeId, onSelectEntry, className, ...props }, ref) {
    return (_jsxs("div", { ref: ref, role: "list", "aria-label": "Turn order queue", "data-slot": "turn-order-strip", className: cn("mw-ui-turn-strip", className), ...props, children: [_jsx("span", { className: "mw-ui-turn-strip-tag", children: "ATB ORDER" }), _jsx("div", { className: "mw-ui-turn-strip-list", children: entries.map((entry, idx) => {
                    const profile = getCharacterById(entry.characterId);
                    const isActive = activeId ? entry.id === activeId : idx === 0;
                    return (_jsxs("button", { type: "button", role: "listitem", "data-team": entry.team, "data-active": isActive ? "true" : "false", className: "mw-ui-turn-node", onClick: () => onSelectEntry?.(entry), children: [_jsx("span", { className: "mw-ui-turn-avatar", children: _jsx(AnimeCharacterSvg, { characterId: entry.characterId, mood: isActive ? "determined" : "neutral", phoneme: "closed" }) }), _jsxs("span", { className: "mw-ui-turn-meta", children: [_jsx("strong", { children: entry.label ?? profile?.name ?? entry.characterId }), _jsxs("small", { children: ["AV ", entry.actionValue] })] })] }, entry.id));
                }) })] }));
});
TurnOrderStrip.displayName = "TurnOrderStrip";
export const LootRevealCard = forwardRef(function LootRevealCard({ characterId = "kuro-signal", title, subtitle, rarity, revealed: controlledRevealed, defaultRevealed = false, onRevealChange, className, ...props }, ref) {
    const { triggerSfx } = useMotion();
    const [uncontrolledRevealed, setUncontrolledRevealed] = useState(defaultRevealed);
    const revealed = controlledRevealed ?? uncontrolledRevealed;
    const profile = getCharacterById(characterId);
    const resolvedRarity = rarity ?? profile?.rarity ?? "legendary";
    const resolvedTitle = title ?? profile?.name ?? "MYTHIC RELIC";
    const resolvedSub = subtitle ??
        (profile
            ? `${profile.title} · ${profile.element.toUpperCase()}`
            : "RARE DROP");
    const handleToggle = () => {
        const next = !revealed;
        setUncontrolledRevealed(next);
        onRevealChange?.(next);
        if (next)
            triggerSfx("gacha-fanfare");
    };
    return (_jsx("div", { ref: ref, "data-slot": "loot-reveal-card", "data-rarity": resolvedRarity, "data-revealed": revealed ? "true" : "false", className: cn("mw-ui-loot-card", className), ...props, children: _jsx("button", { type: "button", className: "mw-ui-loot-card-trigger", "aria-pressed": revealed, onClick: handleToggle, children: !revealed ? (_jsxs("span", { className: "mw-ui-loot-card-back", children: [_jsx("span", { className: "mw-ui-loot-card-rarity", children: resolvedRarity.toUpperCase() }), _jsx("strong", { className: "mw-ui-loot-card-seal", children: "SUMMON CAPSULE" }), _jsx("small", { children: "Click to reveal drop" })] })) : (_jsxs("span", { className: "mw-ui-loot-card-front", children: [_jsx("span", { className: "mw-ui-loot-card-foil", "aria-hidden": "true" }), _jsx("span", { className: "mw-ui-loot-card-rarity", children: resolvedRarity.toUpperCase() }), _jsx("span", { className: "mw-ui-loot-card-art", children: _jsx(AnimeCharacterSvg, { characterId: characterId, mood: "happy", phoneme: "closed" }) }), _jsx("strong", { className: "mw-ui-loot-card-name", children: resolvedTitle }), _jsx("small", { className: "mw-ui-loot-card-sub", children: resolvedSub }), profile ? (_jsxs("span", { className: "mw-ui-loot-card-stats", children: [_jsxs("span", { children: ["ATK ", profile.stats.atk] }), _jsxs("span", { children: ["SPD ", profile.stats.spd] })] })) : null] })) }) }));
});
LootRevealCard.displayName = "LootRevealCard";
export const AchievementToast = forwardRef(function AchievementToast({ open, title, description, points = 150, rarity = "legendary", onDismiss, className, ...props }, ref) {
    const { triggerSfx } = useMotion();
    useEffect(() => {
        if (open)
            triggerSfx("trophy-unlock");
    }, [open, triggerSfx]);
    if (!open)
        return null;
    return (_jsxs("div", { ref: ref, role: "status", "aria-live": "polite", "data-slot": "achievement-toast", "data-rarity": rarity, className: cn("mw-ui-trophy-toast", className), ...props, children: [_jsx("span", { className: "mw-ui-trophy-toast-icon", "aria-hidden": "true", children: _jsx(TrophyCrownIcon, { size: 20, "aria-hidden": "true" }) }), _jsxs("div", { className: "mw-ui-trophy-toast-copy", children: [_jsxs("span", { className: "mw-ui-trophy-toast-eyebrow", children: ["ACHIEVEMENT UNLOCKED \u00B7 +", points, " XP"] }), _jsx("strong", { children: title }), _jsx("small", { children: description })] }), onDismiss ? (_jsx("button", { type: "button", className: "mw-ui-game-mini-btn", onClick: onDismiss, children: "Dismiss" })) : null] }));
});
AchievementToast.displayName = "AchievementToast";




