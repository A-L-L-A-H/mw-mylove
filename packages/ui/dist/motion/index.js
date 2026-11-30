"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Children, createContext, forwardRef, isValidElement, useCallback, useContext, useEffect, useMemo, useRef, useState, } from "react";
import { cn } from "../lib/cn.js";
import { useReducedMotion } from "../lib/use-reduced-motion.js";
import { getGlobalAudioEnabled, playProceduralSfx, PROCEDURAL_SFX_PRESETS, setGlobalAudioEnabled, subscribeAudioPreference, } from "../lib/audio-runtime.js";
import { clampUnit, computeCameraShakeOffset, computeLipSyncPhoneme, evaluateEasing, MOTION_EASING_NAMES, MOTION_PROFILE_SCALES, sampleEasingCurve, stepSpring, } from "./physics.js";
export { clampUnit, computeCameraShakeOffset, computeLipSyncPhoneme, evaluateEasing, MOTION_EASING_NAMES, MOTION_PROFILE_SCALES, playProceduralSfx, PROCEDURAL_SFX_PRESETS, sampleEasingCurve, stepSpring, };
const MotionContext = createContext(null);
export function MotionProvider({ profile: controlledProfile, defaultProfile = "expressive", sfxEnabled: controlledSfxEnabled, defaultSfxEnabled = false, reducedMotion, syncDocumentAttribute = true, children, }) {
    const systemReduced = useReducedMotion(reducedMotion);
    const [uncontrolledProfile, setUncontrolledProfile] = useState(defaultProfile);
    const [uncontrolledSfxEnabled, setUncontrolledSfxEnabled] = useState(() => defaultSfxEnabled || getGlobalAudioEnabled());
    const profile = controlledProfile ?? uncontrolledProfile;
    const sfxEnabled = controlledSfxEnabled ?? uncontrolledSfxEnabled;
    const effectiveProfile = systemReduced ? "off" : profile;
    useEffect(() => {
        if (defaultSfxEnabled)
            setGlobalAudioEnabled(true);
        return subscribeAudioPreference((next) => setUncontrolledSfxEnabled(next));
    }, [defaultSfxEnabled]);
    useEffect(() => {
        if (!syncDocumentAttribute || typeof document === "undefined")
            return;
        document.documentElement.dataset.motionProfile = effectiveProfile;
    }, [effectiveProfile, syncDocumentAttribute]);
    const setSfxEnabled = useCallback((enabled) => {
        setUncontrolledSfxEnabled(enabled);
        setGlobalAudioEnabled(enabled);
    }, []);
    const triggerSfx = useCallback((preset, pitchMultiplier) => playProceduralSfx(preset, sfxEnabled, true, pitchMultiplier), [sfxEnabled]);
    const value = useMemo(() => ({
        profile,
        effectiveProfile,
        reducedMotion: effectiveProfile === "off",
        sfxEnabled,
        setProfile: setUncontrolledProfile,
        setSfxEnabled,
        triggerSfx,
    }), [profile, effectiveProfile, sfxEnabled, setSfxEnabled, triggerSfx]);
    return (_jsx(MotionContext.Provider, { value: value, children: children }));
}
export function useMotion() {
    const ctx = useContext(MotionContext);
    const systemReduced = useReducedMotion();
    if (ctx)
        return ctx;
    const effectiveProfile = systemReduced ? "off" : "expressive";
    return {
        profile: effectiveProfile,
        effectiveProfile,
        reducedMotion: systemReduced,
        sfxEnabled: false,
        setProfile: () => { },
        setSfxEnabled: () => { },
        triggerSfx: () => false,
    };
}
export function useSpringValue(target, config) {
    const { reducedMotion } = useMotion();
    const [value, setValue] = useState(target);
    const stateRef = useRef({
        value: target,
        velocity: 0,
        settled: true,
    });
    useEffect(() => {
        if (reducedMotion ||
            typeof window === "undefined" ||
            typeof requestAnimationFrame !== "function") {
            stateRef.current = { value: target, velocity: 0, settled: true };
            setValue(target);
            return;
        }
        let rafId = 0;
        let lastTime = performance.now();
        const tick = (now) => {
            const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
            lastTime = now;
            const next = stepSpring(stateRef.current.value, target, stateRef.current.velocity, dt, config);
            stateRef.current = next;
            setValue(next.value);
            if (!next.settled) {
                rafId = requestAnimationFrame(tick);
            }
        };
        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, [
        target,
        reducedMotion,
        config?.stiffness,
        config?.damping,
        config?.mass,
        config?.precision,
    ]);
    return value;
}
export const MotionPresence = forwardRef(function MotionPresence({ present, preset = "pop-in", exitMs = 180, className, children, ...props }, ref) {
    const { reducedMotion } = useMotion();
    const [mounted, setMounted] = useState(present);
    const [state, setState] = useState(present ? "entered" : "exiting");
    useEffect(() => {
        if (present) {
            setMounted(true);
            setState("entered");
            return;
        }
        if (reducedMotion || exitMs <= 0) {
            setMounted(false);
            return;
        }
        setState("exiting");
        const timer = window.setTimeout(() => setMounted(false), exitMs);
        return () => window.clearTimeout(timer);
    }, [present, reducedMotion, exitMs]);
    if (!mounted)
        return null;
    return (_jsx("div", { ref: ref, "data-slot": "motion-presence", "data-preset": preset, "data-presence-state": state, "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-motion-presence", className), ...props, children: children }));
});
MotionPresence.displayName = "MotionPresence";
export const MotionStage = forwardRef(function MotionStage({ preset = "pop-in", delayMs = 0, replayKey, shakeIntensity = 0, shakeSeed = 0, hitstopMs = 0, className, style, children, ...props }, ref) {
    const { reducedMotion, effectiveProfile } = useMotion();
    const [shakeOffset, setShakeOffset] = useState({
        x: 0,
        y: 0,
        rotateDeg: 0,
    });
    const [hitstopActive, setHitstopActive] = useState(false);
    useEffect(() => {
        if (reducedMotion || shakeIntensity <= 0 || shakeSeed <= 0) {
            setShakeOffset({ x: 0, y: 0, rotateDeg: 0 });
            return;
        }
        let rafId = 0;
        let frame = 0;
        const totalFrames = 14;
        const tick = () => {
            const progress = clampUnit(frame / totalFrames);
            setShakeOffset(computeCameraShakeOffset(progress, shakeIntensity, shakeSeed + frame));
            frame += 1;
            if (frame <= totalFrames) {
                rafId = requestAnimationFrame(tick);
            }
            else {
                setShakeOffset({ x: 0, y: 0, rotateDeg: 0 });
            }
        };
        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, [reducedMotion, shakeIntensity, shakeSeed]);
    useEffect(() => {
        if (reducedMotion || hitstopMs <= 0 || shakeSeed <= 0) {
            setHitstopActive(false);
            return;
        }
        setHitstopActive(true);
        const timer = window.setTimeout(() => setHitstopActive(false), Math.min(260, hitstopMs));
        return () => window.clearTimeout(timer);
    }, [reducedMotion, hitstopMs, shakeSeed]);
    const hasShake = !reducedMotion &&
        (shakeOffset.x !== 0 ||
            shakeOffset.y !== 0 ||
            shakeOffset.rotateDeg !== 0);
    const mergedStyle = {
        ...style,
        "--mw-motion-delay-offset": `${Math.max(0, delayMs)}ms`,
        ...(hasShake
            ? {
                transform: `translate3d(${shakeOffset.x.toFixed(2)}px, ${shakeOffset.y.toFixed(2)}px, 0) rotate(${shakeOffset.rotateDeg.toFixed(2)}deg)`,
            }
            : {}),
    };
    return (_jsx("div", { ref: ref, "data-slot": "motion-stage", "data-preset": preset, "data-motion-profile": effectiveProfile, "data-reduced-motion": reducedMotion ? "true" : "false", "data-shaking": hasShake ? "true" : "false", "data-hitstop": hitstopActive ? "true" : "false", className: cn("mw-ui-motion-stage", className), style: mergedStyle, ...props, children: children }, replayKey));
});
MotionStage.displayName = "MotionStage";
export const StaggerGroup = forwardRef(function StaggerGroup({ preset = "pop-in", staggerMs = 55, initialDelayMs = 0, className, children, ...props }, ref) {
    const { reducedMotion } = useMotion();
    return (_jsx("div", { ref: ref, "data-slot": "stagger-group", "data-preset": preset, "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-stagger-group", className), ...props, children: Children.map(children, (child, index) => {
            if (!isValidElement(child))
                return child;
            const delay = reducedMotion ? 0 : initialDelayMs + index * staggerMs;
            return (_jsx("div", { className: "mw-ui-stagger-item", "data-preset": preset, style: { "--mw-motion-delay-offset": `${delay}ms` }, children: child }));
        }) }));
});
StaggerGroup.displayName = "StaggerGroup";
export const ScrollReveal = forwardRef(function ScrollReveal({ preset = "slide-snap", once = true, threshold = 0.15, className, children, ...props }, ref) {
    const { reducedMotion } = useMotion();
    const localRef = useRef(null);
    const [visible, setVisible] = useState(reducedMotion || typeof IntersectionObserver === "undefined");
    useEffect(() => {
        if (reducedMotion || typeof IntersectionObserver === "undefined") {
            setVisible(true);
            return;
        }
        const node = localRef.current;
        if (!node)
            return;
        const observer = new IntersectionObserver((entries) => {
            const entry = entries[0];
            if (!entry)
                return;
            if (entry.isIntersecting) {
                setVisible(true);
                if (once)
                    observer.disconnect();
            }
            else if (!once) {
                setVisible(false);
            }
        }, { threshold });
        observer.observe(node);
        return () => observer.disconnect();
    }, [once, threshold, reducedMotion]);
    return (_jsx("div", { ref: (node) => {
            localRef.current = node;
            if (typeof ref === "function")
                ref(node);
            else if (ref)
                ref.current = node;
        }, "data-slot": "scroll-reveal", "data-preset": preset, "data-visible": visible ? "true" : "false", "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-scroll-reveal", className), ...props, children: children }));
});
ScrollReveal.displayName = "ScrollReveal";
export const KineticText = forwardRef(function KineticText({ text, variant = "stamp-drop", splitBy = "word", staggerMs = 45, className, ...props }, ref) {
    const { reducedMotion } = useMotion();
    const segments = useMemo(() => (splitBy === "char" ? Array.from(text) : text.split(/(\s+)/)), [text, splitBy]);
    return (_jsx("span", { ref: ref, "data-slot": "kinetic-text", "data-variant": variant, "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-kinetic-text", className), ...props, children: segments.map((seg, idx) => (_jsx("span", { "aria-hidden": "true", className: "mw-ui-kinetic-segment", style: {
                "--mw-motion-delay-offset": reducedMotion
                    ? "0ms"
                    : `${idx * staggerMs}ms`,
            }, children: seg === " " ? "\u00A0" : seg }, `${idx}-${seg}`))) }));
});
KineticText.displayName = "KineticText";
export const AnimatedNumber = forwardRef(function AnimatedNumber({ value, durationMs = 360, decimals = 0, prefix = "", suffix = "", format, className, ...props }, ref) {
    const { reducedMotion } = useMotion();
    const [display, setDisplay] = useState(value);
    const prevRef = useRef(value);
    useEffect(() => {
        const from = prevRef.current;
        prevRef.current = value;
        if (reducedMotion ||
            durationMs <= 0 ||
            from === value ||
            typeof window === "undefined" ||
            typeof requestAnimationFrame !== "function") {
            setDisplay(value);
            return;
        }
        let rafId = 0;
        const start = performance.now();
        const step = (now) => {
            const progress = clampUnit((now - start) / durationMs);
            const eased = evaluateEasing(progress, "ease-out");
            setDisplay(from + (value - from) * eased);
            if (progress < 1) {
                rafId = requestAnimationFrame(step);
            }
            else {
                setDisplay(value);
            }
        };
        rafId = requestAnimationFrame(step);
        return () => cancelAnimationFrame(rafId);
    }, [value, durationMs, reducedMotion]);
    const formatted = format
        ? format(display)
        : `${prefix}${display.toLocaleString(undefined, {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
        })}${suffix}`;
    return (_jsx("span", { ref: ref, "data-slot": "animated-number", "data-value": value, className: cn("mw-ui-animated-number", className), ...props, children: formatted }));
});
AnimatedNumber.displayName = "AnimatedNumber";
export const MarqueeRibbon = forwardRef(function MarqueeRibbon({ items, speedSec = 22, reverse = false, tone = "ink", className, style, ...props }, ref) {
    const { reducedMotion } = useMotion();
    return (_jsx("div", { ref: ref, "data-slot": "marquee-ribbon", "data-tone": tone, "data-reverse": reverse ? "true" : "false", "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-marquee", className), style: {
            ...style,
            "--mw-marquee-duration": `${Math.max(4, speedSec)}s`,
        }, ...props, children: _jsxs("div", { className: "mw-ui-marquee-track", children: [items.map((item, idx) => (_jsx("span", { className: "mw-ui-marquee-item", children: item }, `a-${idx}`))), !reducedMotion
                    ? items.map((item, idx) => (_jsx("span", { "aria-hidden": "true", className: "mw-ui-marquee-item", children: item }, `b-${idx}`)))
                    : null] }) }));
});
MarqueeRibbon.displayName = "MarqueeRibbon";
export const PageTransitionCurtain = forwardRef(function PageTransitionCurtain({ active, variant = "ink-wipe", label, className, ...props }, ref) {
    const { reducedMotion } = useMotion();
    return (_jsx("div", { ref: ref, "aria-hidden": !active, "data-slot": "page-transition-curtain", "data-active": active ? "true" : "false", "data-variant": variant, "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-page-curtain", className), ...props, children: label ? _jsx("span", { className: "mw-ui-page-curtain-label", children: label }) : null }));
});
PageTransitionCurtain.displayName = "PageTransitionCurtain";
export const ScreenFXOverlay = forwardRef(function ScreenFXOverlay({ effect, active = true, className, ...props }, ref) {
    const { reducedMotion } = useMotion();
    return (_jsx("div", { ref: ref, "aria-hidden": "true", "data-slot": "screen-fx-overlay", "data-effect": effect, "data-active": active ? "true" : "false", "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-screen-fx", className), ...props }));
});
ScreenFXOverlay.displayName = "ScreenFXOverlay";
export const StateMorphButton = forwardRef(function StateMorphButton({ status, idleLabel, loadingLabel = "Working…", successLabel = "Done", errorLabel = "Retry", sfxPreset = "toggle-pop", className, disabled, onClick, ...props }, ref) {
    const { triggerSfx } = useMotion();
    const label = status === "loading"
        ? loadingLabel
        : status === "success"
            ? successLabel
            : status === "error"
                ? errorLabel
                : idleLabel;
    return (_jsxs("button", { ref: ref, type: "button", "data-slot": "state-morph-button", "data-status": status, "aria-busy": status === "loading" || undefined, disabled: disabled || status === "loading", className: cn("mw-ui-button mw-ui-morph-button", className), onClick: (event) => {
            triggerSfx(sfxPreset);
            onClick?.(event);
        }, ...props, children: [status === "loading" ? (_jsx("span", { "aria-hidden": "true", className: "mw-ui-morph-spinner" })) : status === "success" ? (_jsx("svg", { "aria-hidden": "true", viewBox: "0 0 16 16", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", className: "mw-ui-morph-check", children: _jsx("path", { d: "M3 8.5 6.5 12 13 4.5" }) })) : status === "error" ? (_jsx("svg", { "aria-hidden": "true", viewBox: "0 0 16 16", width: "14", height: "14", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", children: _jsx("path", { d: "M4 4l8 8M12 4l-8 8" }) })) : null, _jsx("span", { children: label })] }));
});
StateMorphButton.displayName = "StateMorphButton";
export { buildMotionTimelineSvgGeometry, DEFAULT_MOTION_TIMELINE_KEYFRAMES, evaluateMotionTimeline, normalizeKeyframes, } from "./timeline-math.js";
export { applyEasingPresetToKeyframes, buildEasingPreviewPathD, filterEasingPresets, getEasingPresetById, MOTION_EASING_CATEGORIES, MOTION_EASING_PRESETS, } from "./easing-presets.js";
export { MotionTimeline, } from "../components/motion-timeline.js";




