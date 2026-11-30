"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useCallback, useEffect, useMemo, useState, } from "react";
import { cn } from "../lib/cn.js";
import { getCharacterById, } from "../lib/character-registry.js";
import { computeLipSyncPhoneme, useMotion, } from "../motion/index.js";
import { AnimeCharacterSvg } from "./anime-avatar.js";
import { AnimeCutIn, AnimeEmoteBubble, EpisodeTitleCard, VisualNovelStage, } from "./anime-stage.js";
export { AnimeCharacterSvg, AnimeCutIn, AnimeEmoteBubble, EpisodeTitleCard, VisualNovelStage, };
export function useLipSync(text, visibleChars, speaking) {
    return useMemo(() => computeLipSyncPhoneme(text, visibleChars, speaking), [text, visibleChars, speaking]);
}
export const CartoonRig = forwardRef(function CartoonRig({ characterId, name, mood, pose = "idle", size = "md", emote, phoneme = "closed", breathing = true, blink = true, bounceWalk = false, squashTrigger = 0, className, children, ...props }, ref) {
    const { reducedMotion } = useMotion();
    const [squashing, setSquashing] = useState(false);
    const profile = getCharacterById(characterId);
    const resolvedName = name ?? profile?.name ?? "Character";
    const resolvedMood = mood ?? profile?.defaultMood ?? "neutral";
    useEffect(() => {
        if (squashTrigger <= 0 || reducedMotion)
            return;
        setSquashing(true);
        const timer = window.setTimeout(() => setSquashing(false), 320);
        return () => window.clearTimeout(timer);
    }, [squashTrigger, reducedMotion]);
    return (_jsxs("div", { ref: ref, role: "img", "aria-label": `${resolvedName} (${resolvedMood}, mouth ${phoneme})`, "data-slot": "cartoon-rig", "data-character-id": characterId, "data-mood": resolvedMood, "data-pose": pose, "data-size": size, "data-phoneme": phoneme, "data-breathing": breathing && !reducedMotion ? "true" : "false", "data-blink": blink && !reducedMotion ? "true" : "false", "data-bounce-walk": bounceWalk && !reducedMotion ? "true" : "false", "data-squashing": squashing ? "true" : "false", "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-cartoon-rig", className), ...props, children: [emote ? _jsx(AnimeEmoteBubble, { kind: emote }) : null, _jsx("div", { className: "mw-ui-cartoon-rig-body", children: children ?? (_jsx(AnimeCharacterSvg, { characterId: characterId, mood: resolvedMood, phoneme: phoneme })) })] }));
});
CartoonRig.displayName = "CartoonRig";
export const OnomatopoeiaSFX = forwardRef(function OnomatopoeiaSFX({ text, tone = "impact", tiltDeg = -8, burst = true, className, style, ...props }, ref) {
    const { reducedMotion } = useMotion();
    return (_jsxs("div", { ref: ref, "data-slot": "onomatopoeia-sfx", "data-tone": tone, "data-burst": burst ? "true" : "false", "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-cartoon-sfx", className), style: { ...style, "--mw-sfx-tilt": `${tiltDeg}deg` }, ...props, children: [burst ? (_jsx("svg", { viewBox: "0 0 180 84", preserveAspectRatio: "none", className: "mw-ui-cartoon-sfx-burst", "aria-hidden": "true", children: _jsx("polygon", { points: "10,20 42,26 56,4 82,22 114,4 126,24 168,14 152,42 176,62 134,58 122,80 92,62 60,80 50,58 8,66 28,42" }) })) : null, _jsx("span", { className: "mw-ui-cartoon-sfx-word", children: text })] }));
});
OnomatopoeiaSFX.displayName = "OnomatopoeiaSFX";
export const SmearFrame = forwardRef(function SmearFrame({ active, direction = "right", className, children, ...props }, ref) {
    const { reducedMotion } = useMotion();
    return (_jsx("div", { ref: ref, "data-slot": "smear-frame", "data-active": active && !reducedMotion ? "true" : "false", "data-direction": direction, className: cn("mw-ui-cartoon-smear", className), ...props, children: children }));
});
SmearFrame.displayName = "SmearFrame";
export const ImpactFlash = forwardRef(function ImpactFlash({ active, className, ...props }, ref) {
    const { reducedMotion } = useMotion();
    return (_jsx("div", { ref: ref, "aria-hidden": "true", "data-slot": "impact-flash", "data-active": active && !reducedMotion ? "true" : "false", className: cn("mw-ui-cartoon-impact-flash", className), ...props }));
});
ImpactFlash.displayName = "ImpactFlash";
export const TimelineScrubberUI = forwardRef(function TimelineScrubberUI({ beats, activeIndex, playing, speed, onSelectBeat, onTogglePlay, onStep, onSpeedChange, className, ...props }, ref) {
    const totalMs = beats.reduce((sum, b) => sum + b.durationMs, 0);
    return (_jsxs("div", { ref: ref, "data-slot": "timeline-scrubber", className: cn("mw-ui-cartoon-timeline", className), ...props, children: [_jsxs("div", { className: "mw-ui-cartoon-timeline-bar", children: [_jsxs("div", { className: "mw-ui-cartoon-timeline-controls", children: [_jsx("button", { type: "button", className: "mw-ui-game-mini-btn", onClick: () => onStep(-1), children: "Prev" }), _jsx("button", { type: "button", className: "mw-ui-game-mini-btn", onClick: onTogglePlay, children: playing ? "Pause" : "Play" }), _jsx("button", { type: "button", className: "mw-ui-game-mini-btn", onClick: () => onStep(1), children: "Next" })] }), _jsx("div", { className: "mw-ui-cartoon-timeline-speeds", role: "group", "aria-label": "Playback speed", children: [0.5, 1, 1.5].map((spd) => (_jsxs("button", { type: "button", "aria-pressed": speed === spd, className: "mw-ui-game-mini-btn", onClick: () => onSpeedChange(spd), children: [spd, "x"] }, spd))) })] }), _jsx("div", { className: "mw-ui-cartoon-tracks", role: "tablist", "aria-label": "Storyboard beats", children: beats.map((beat, idx) => {
                    const widthPct = totalMs > 0 ? Math.max(14, (beat.durationMs / totalMs) * 100) : 33;
                    const active = idx === activeIndex;
                    return (_jsxs("button", { type: "button", role: "tab", "aria-selected": active, "data-active": active ? "true" : "false", className: "mw-ui-cartoon-track-beat", style: { flexBasis: `${widthPct}%` }, onClick: () => onSelectBeat(idx), children: [_jsxs("span", { className: "mw-ui-cartoon-track-index", children: ["0", idx + 1] }), _jsx("span", { className: "mw-ui-cartoon-track-label", children: beat.label }), _jsxs("small", { children: [(beat.durationMs / 1000).toFixed(1), "s"] })] }, beat.id));
                }) })] }));
});
TimelineScrubberUI.displayName = "TimelineScrubberUI";
export const StoryboardPlayer = forwardRef(function StoryboardPlayer({ title, beats, autoPlay = false, onExportJson, className, ...props }, ref) {
    const { reducedMotion, triggerSfx } = useMotion();
    const [activeIndex, setActiveIndex] = useState(0);
    const [playing, setPlaying] = useState(autoPlay);
    const [speed, setSpeed] = useState(1);
    const [squashTick, setSquashTick] = useState(0);
    const [visibleChars, setVisibleChars] = useState(0);
    const [exported, setExported] = useState(false);
    const safeIndex = Math.min(Math.max(0, activeIndex), Math.max(0, beats.length - 1));
    const current = beats[safeIndex];
    const currentProfile = getCharacterById(current?.characterId);
    useEffect(() => {
        if (!current)
            return;
        setSquashTick((n) => n + 1);
        setVisibleChars(reducedMotion ? current.line.length : 0);
        if (current.audioCue) {
            triggerSfx(current.audioCue, currentProfile?.voicePitch ?? 1);
        }
    }, [
        safeIndex,
        current,
        currentProfile?.voicePitch,
        reducedMotion,
        triggerSfx,
    ]);
    useEffect(() => {
        if (!current || reducedMotion || visibleChars >= current.line.length)
            return;
        const timer = window.setTimeout(() => {
            setVisibleChars((c) => Math.min(current.line.length, c + 2));
        }, Math.max(16, Math.round(38 / speed)));
        return () => window.clearTimeout(timer);
    }, [current, visibleChars, reducedMotion, speed]);
    useEffect(() => {
        if (!playing || !current || beats.length <= 1)
            return;
        const timer = window.setTimeout(() => {
            setActiveIndex((prev) => (prev + 1) % beats.length);
        }, Math.max(400, Math.round(current.durationMs / speed)));
        return () => window.clearTimeout(timer);
    }, [playing, current, beats.length, speed, safeIndex]);
    const stepBeat = useCallback((delta) => {
        if (beats.length === 0)
            return;
        setActiveIndex((prev) => (prev + delta + beats.length) % beats.length);
    }, [beats.length]);
    const phoneme = useLipSync(current?.line ?? "", visibleChars, Boolean(current && visibleChars < current.line.length));
    const handleExport = useCallback(() => {
        const json = JSON.stringify({ title, beats }, null, 2);
        onExportJson?.(json);
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
            void navigator.clipboard.writeText(json).catch(() => { });
        }
        setExported(true);
        window.setTimeout(() => setExported(false), 1800);
    }, [title, beats, onExportJson]);
    if (!current)
        return null;
    const stageTransform = reducedMotion
        ? undefined
        : {
            transform: `scale(${current.cameraZoom ?? 1}) translateX(${current.cameraX ?? 0}px)`,
        };
    return (_jsxs("section", { ref: ref, "aria-label": title, "data-slot": "storyboard-player", "data-beat-index": safeIndex, className: cn("mw-ui-cartoon-player", className), ...props, children: [_jsxs("div", { className: "mw-ui-cartoon-player-head", children: [_jsxs("div", { className: "mw-ui-cartoon-player-meta", children: [_jsxs("span", { className: "mw-ui-cartoon-player-badge", children: ["BEAT 0", safeIndex + 1, " / 0", beats.length] }), _jsx("strong", { className: "mw-ui-cartoon-player-title", children: title })] }), _jsx("button", { type: "button", className: "mw-ui-game-mini-btn", onClick: handleExport, children: exported ? "Copied JSON" : "Export Storyboard JSON" })] }), _jsxs("div", { className: "mw-ui-cartoon-stage", children: [_jsx(ImpactFlash, { active: Boolean(current.impactFlash) }), _jsxs("div", { className: "mw-ui-cartoon-stage-camera", style: stageTransform, children: [_jsx(CartoonRig, { characterId: current.characterId, name: current.speaker, mood: current.mood, emote: current.emote, phoneme: phoneme, bounceWalk: playing, squashTrigger: squashTick }), current.sfxWord ? (_jsx(OnomatopoeiaSFX, { text: current.sfxWord, tone: current.sfxTone ?? "impact" }, `${current.id}-${squashTick}`)) : null] }), _jsxs("div", { className: "mw-ui-cartoon-caption", "aria-live": "polite", children: [_jsxs("span", { className: "mw-ui-cartoon-caption-speaker", children: [current.speaker, ":"] }), " ", _jsx("span", { children: current.line.slice(0, visibleChars) })] })] }), _jsx(TimelineScrubberUI, { beats: beats, activeIndex: safeIndex, playing: playing, speed: speed, onSelectBeat: (idx) => setActiveIndex(idx), onTogglePlay: () => setPlaying((p) => !p), onStep: stepBeat, onSpeedChange: setSpeed })] }));
});
StoryboardPlayer.displayName = "StoryboardPlayer";




