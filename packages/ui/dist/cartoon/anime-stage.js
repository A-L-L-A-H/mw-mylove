"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useCallback, useEffect, useMemo, useState, } from "react";
import { cn } from "../lib/cn.js";
import { getCharacterById, } from "../lib/character-registry.js";
import { computeLipSyncPhoneme, useMotion } from "../motion/index.js";
import { AnimeCharacterSvg } from "./anime-avatar.js";
export const AnimeEmoteBubble = forwardRef(function AnimeEmoteBubble({ kind, active = true, className, ...props }, ref) {
    const { reducedMotion } = useMotion();
    if (!active)
        return null;
    return (_jsx("span", { ref: ref, "aria-hidden": "true", "data-slot": "anime-emote-bubble", "data-kind": kind, "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-anime-emote", className), ...props, children: _jsx("svg", { viewBox: "0 0 28 28", className: "mw-ui-anime-emote-svg", "aria-hidden": "true", children: kind === "sweatdrop" ? (_jsxs(_Fragment, { children: [_jsx("path", { d: "M 14 3 C 18 9 22 14 22 19 A 8 8 0 0 1 6 19 C 6 14 10 9 14 3 Z", className: "mw-ui-anime-emote-fill" }), _jsx("path", { d: "M 11 17 C 11 19.5 12.2 21 14 21.5", fill: "none", className: "mw-ui-anime-emote-glint" })] })) : kind === "anger" ? (_jsx("path", { d: "M 10 4 V 9 A 2 2 0 0 1 8 11 H 3 M 18 4 V 9 A 2 2 0 0 0 20 11 H 25 M 10 24 V 19 A 2 2 0 0 0 8 17 H 3 M 18 24 V 19 A 2 2 0 0 1 20 17 H 25", fill: "none", className: "mw-ui-anime-emote-stroke" })) : kind === "shock" ? (_jsx("path", { d: "M 6 3 L 10 12 L 6 14 L 10 25 M 14 3 V 18 M 14 22 V 25 M 22 3 L 18 12 L 22 14 L 18 25", fill: "none", className: "mw-ui-anime-emote-stroke" })) : kind === "sparkle" ? (_jsxs(_Fragment, { children: [_jsx("path", { d: "M 14 2 L 17 11 L 26 14 L 17 17 L 14 26 L 11 17 L 2 14 L 11 11 Z", className: "mw-ui-anime-emote-fill" }), _jsx("circle", { cx: "22", cy: "6", r: "2", className: "mw-ui-anime-emote-fill" })] })) : kind === "question" ? (_jsxs(_Fragment, { children: [_jsx("path", { d: "M 9 10 C 9 6 19 6 19 10.5 C 19 13.5 14 14 14 17.5", fill: "none", className: "mw-ui-anime-emote-stroke" }), _jsx("circle", { cx: "14", cy: "22.5", r: "2", className: "mw-ui-anime-emote-fill" })] })) : (_jsxs(_Fragment, { children: [_jsx("path", { d: "M 14 4 V 17", fill: "none", className: "mw-ui-anime-emote-stroke" }), _jsx("circle", { cx: "14", cy: "22.5", r: "2.2", className: "mw-ui-anime-emote-fill" })] })) }) }));
});
AnimeEmoteBubble.displayName = "AnimeEmoteBubble";
export const AnimeCutIn = forwardRef(function AnimeCutIn({ active, characterId = "kuro-signal", title, subtitle, jpCallout, tone = "primary", onDismiss, className, ...props }, ref) {
    const { reducedMotion, triggerSfx } = useMotion();
    const profile = getCharacterById(characterId);
    useEffect(() => {
        if (active) {
            triggerSfx("cut-in-slash", profile?.voicePitch ?? 1);
        }
    }, [active, profile?.voicePitch, triggerSfx]);
    if (!active)
        return null;
    const resolvedTitle = title ?? profile?.ultimate.name ?? "OVERDRIVE SLASH";
    const resolvedJp = jpCallout ?? profile?.ultimate.jpCallout ?? "必殺・オーバードライブ！";
    const resolvedSub = subtitle ??
        (profile
            ? `${profile.name} · ${profile.ultimate.quote}`
            : "FULL LIMIT BREAK");
    return (_jsxs("div", { ref: ref, role: "status", "aria-live": "assertive", "data-slot": "anime-cut-in", "data-tone": tone, "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-anime-cutin", className), ...props, children: [_jsx("div", { className: "mw-ui-anime-cutin-speedlines", "aria-hidden": "true" }), _jsxs("div", { className: "mw-ui-anime-cutin-strip", children: [_jsx("div", { className: "mw-ui-anime-cutin-portrait", children: _jsx(AnimeCharacterSvg, { characterId: characterId, mood: "determined", phoneme: "wide" }) }), _jsxs("div", { className: "mw-ui-anime-cutin-copy", children: [_jsx("span", { className: "mw-ui-anime-cutin-jp", children: resolvedJp }), _jsx("strong", { className: "mw-ui-anime-cutin-title", children: resolvedTitle }), _jsx("span", { className: "mw-ui-anime-cutin-sub", children: resolvedSub })] }), onDismiss ? (_jsx("button", { type: "button", className: "mw-ui-game-mini-btn mw-ui-anime-cutin-close", onClick: onDismiss, children: "OK" })) : null] })] }));
});
AnimeCutIn.displayName = "AnimeCutIn";
export const VisualNovelStage = forwardRef(function VisualNovelStage({ sceneTitle = "ACT 01 · SIGNAL TOWER", castIds, lines, onChoiceSelect, className, ...props }, ref) {
    const { reducedMotion, triggerSfx } = useMotion();
    const [index, setIndex] = useState(0);
    const [visibleChars, setVisibleChars] = useState(0);
    const [backlogOpen, setBacklogOpen] = useState(false);
    const safeIndex = Math.min(Math.max(0, index), Math.max(0, lines.length - 1));
    const current = lines[safeIndex];
    const speaker = getCharacterById(current?.speakerId);
    useEffect(() => {
        if (!current)
            return;
        setVisibleChars(reducedMotion ? current.text.length : 0);
    }, [current, reducedMotion]);
    useEffect(() => {
        if (!current || reducedMotion || visibleChars >= current.text.length)
            return;
        const timer = window.setTimeout(() => {
            setVisibleChars((c) => {
                const next = Math.min(current.text.length, c + 2);
                if (next % 6 === 0)
                    triggerSfx("dialogue-blip", speaker?.voicePitch ?? 1);
                return next;
            });
        }, 28);
        return () => window.clearTimeout(timer);
    }, [current, visibleChars, reducedMotion, speaker?.voicePitch, triggerSfx]);
    const handleAdvance = useCallback(() => {
        if (!current)
            return;
        if (visibleChars < current.text.length) {
            setVisibleChars(current.text.length);
            return;
        }
        triggerSfx("click-soft");
        setIndex((prev) => (prev + 1) % Math.max(1, lines.length));
    }, [current, visibleChars, lines.length, triggerSfx]);
    const stageCast = useMemo(() => {
        const slots = [
            "left",
            "center",
            "right",
        ];
        return castIds.slice(0, 3).map((id, idx) => ({
            id,
            slot: slots[idx] ?? "center",
            profile: getCharacterById(id),
        }));
    }, [castIds]);
    if (!current)
        return null;
    const isSpeaking = visibleChars < current.text.length;
    const phoneme = computeLipSyncPhoneme(current.text, visibleChars, isSpeaking);
    return (_jsxs("section", { ref: ref, "aria-label": sceneTitle, "data-slot": "visual-novel-stage", className: cn("mw-ui-vn-stage", className), ...props, children: [_jsxs("div", { className: "mw-ui-vn-topbar", children: [_jsx("span", { className: "mw-ui-vn-scene-tag", children: sceneTitle }), _jsxs("div", { className: "mw-ui-vn-topbar-actions", children: [_jsxs("span", { className: "mw-ui-vn-progress", children: [safeIndex + 1, " / ", lines.length] }), _jsx("button", { type: "button", className: "mw-ui-game-mini-btn", "aria-pressed": backlogOpen, onClick: () => setBacklogOpen((prev) => !prev), children: backlogOpen ? "Close Log" : "Backlog" })] })] }), _jsx("div", { className: "mw-ui-vn-backdrop", children: _jsx("div", { className: "mw-ui-vn-cast", children: stageCast.map(({ id, slot, profile }) => {
                        const active = id === current.speakerId;
                        const charMood = active
                            ? (current.mood ?? profile?.defaultMood ?? "neutral")
                            : "neutral";
                        return (_jsxs("div", { "data-slot-pos": slot, "data-speaking": active ? "true" : "false", className: "mw-ui-vn-actor", children: [active && current.emote ? (_jsx(AnimeEmoteBubble, { kind: current.emote })) : null, _jsx(AnimeCharacterSvg, { characterId: id, mood: charMood, phoneme: active ? phoneme : "closed" }), _jsx("span", { className: "mw-ui-vn-actor-tag", children: profile?.name ?? id })] }, id));
                    }) }) }), backlogOpen ? (_jsx("div", { className: "mw-ui-vn-backlog", role: "region", "aria-label": "Dialogue backlog", children: lines.slice(0, safeIndex + 1).map((entry) => {
                    const who = getCharacterById(entry.speakerId);
                    return (_jsxs("p", { className: "mw-ui-vn-backlog-line", children: [_jsxs("strong", { children: [who?.name ?? entry.speakerId, ":"] }), " ", entry.text] }, entry.id));
                }) })) : null, _jsxs("div", { className: "mw-ui-vn-dialogue-panel", children: [_jsxs("div", { className: "mw-ui-vn-nameplate", children: [_jsx("span", { children: speaker?.name ?? current.speakerId }), speaker ? _jsx("small", { children: speaker.title }) : null] }), _jsx("p", { className: "mw-ui-vn-text", "aria-live": "polite", children: current.text.slice(0, visibleChars) }), current.choices && current.choices.length > 0 && !isSpeaking ? (_jsx("div", { className: "mw-ui-vn-choices", role: "group", "aria-label": "Story choices", children: current.choices.map((choice) => (_jsx("button", { type: "button", className: "mw-ui-game-choice-btn", onClick: () => {
                                triggerSfx("toggle-pop");
                                onChoiceSelect?.(choice.id, current.id);
                                setIndex((prev) => (prev + 1) % lines.length);
                            }, children: _jsx("span", { children: choice.label }) }, choice.id))) })) : (_jsx("div", { className: "mw-ui-vn-footer", children: _jsxs("button", { type: "button", className: "mw-ui-game-advance-btn", onClick: handleAdvance, children: [_jsx("span", { children: isSpeaking ? "Reveal" : "Next Line" }), _jsx("span", { "aria-hidden": "true", children: "\u25B8" })] }) }))] })] }));
});
VisualNovelStage.displayName = "VisualNovelStage";
export const EpisodeTitleCard = forwardRef(function EpisodeTitleCard({ episodeLabel, title, jpSubtitle, accent = "primary", replayKey = 0, className, ...props }, ref) {
    const { reducedMotion } = useMotion();
    return (_jsxs("div", { ref: ref, "data-slot": "episode-title-card", "data-accent": accent, "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-episode-card", className), ...props, children: [_jsxs("div", { className: "mw-ui-episode-card-bar", children: [_jsx("span", { className: "mw-ui-episode-card-ep", children: episodeLabel }), jpSubtitle ? (_jsx("span", { className: "mw-ui-episode-card-jp", children: jpSubtitle })) : null] }), _jsx("h3", { className: "mw-ui-episode-card-title", children: title })] }, replayKey));
});
EpisodeTitleCard.displayName = "EpisodeTitleCard";




