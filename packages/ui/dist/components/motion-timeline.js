"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { forwardRef, useCallback, useEffect, useMemo, useRef, useState, } from "react";
import { cn } from "../lib/cn.js";
import { clampUnit } from "../motion/physics.js";
import { applyEasingPresetToKeyframes, buildEasingPreviewPathD, filterEasingPresets, getEasingPresetById, MOTION_EASING_CATEGORIES, MOTION_EASING_PRESETS, } from "../motion/easing-presets.js";
import { buildMotionTimelineSvgGeometry, DEFAULT_MOTION_TIMELINE_KEYFRAMES, evaluateMotionTimeline, normalizeKeyframes, } from "../motion/timeline-math.js";
import { useMotion } from "../motion/index.js";
import { useComponentPixelFx } from "../pixelfx.js";
const SPEED_OPTIONS = [0.5, 1, 1.5];
export const MotionTimeline = forwardRef(function MotionTimeline({ title = "Motion Timeline", subtitle, keyframes = DEFAULT_MOTION_TIMELINE_KEYFRAMES, durationMs = 1600, defaultEasing = "ease-out", playing: controlledPlaying, defaultPlaying = false, onPlayingChange, progress: controlledProgress, defaultProgress = 0, onProgressChange, loop: controlledLoop, defaultLoop = true, speed: controlledSpeed, showPreview = true, allowEasingEdit = false, showPresetLibrary, defaultApplyScope = "all", onKeyframeSelect, onSegmentEasingChange, onApplyEasingPreset, className, fx = "auto", ...props }, ref) {
    const { reducedMotion, triggerSfx } = useMotion();
    const [uncontrolledPlaying, setUncontrolledPlaying] = useState(() => defaultPlaying && !reducedMotion);
    const [uncontrolledProgress, setUncontrolledProgress] = useState(() => clampUnit(defaultProgress));
    const [uncontrolledLoop, setUncontrolledLoop] = useState(defaultLoop);
    const [uncontrolledSpeed, setUncontrolledSpeed] = useState(1);
    const [presetCategory, setPresetCategory] = useState("all");
    const [applyScope, setApplyScope] = useState(defaultApplyScope);
    const [localKeyframes, setLocalKeyframes] = useState(null);
    useEffect(() => {
        setLocalKeyframes(null);
    }, [keyframes]);
    const isPlaying = controlledPlaying ?? uncontrolledPlaying;
    const currentProgress = clampUnit(controlledProgress ?? uncontrolledProgress);
    const isLooping = controlledLoop ?? uncontrolledLoop;
    const playbackSpeed = controlledSpeed ?? uncontrolledSpeed;
    const safeDuration = Math.max(200, durationMs);
    const presetLibraryVisible = showPresetLibrary ?? allowEasingEdit;
    const progressRef = useRef(currentProgress);
    progressRef.current = currentProgress;
    const setPlaying = useCallback((next) => {
        if (controlledPlaying === undefined) {
            setUncontrolledPlaying(next);
        }
        onPlayingChange?.(next);
    }, [controlledPlaying, onPlayingChange]);
    const setProgress = useCallback((next) => {
        const clamped = clampUnit(next);
        progressRef.current = clamped;
        if (controlledProgress === undefined) {
            setUncontrolledProgress(clamped);
        }
        onProgressChange?.(clamped);
    }, [controlledProgress, onProgressChange]);
    const effectiveKeyframes = localKeyframes ?? keyframes;
    const normalizedKeyframes = useMemo(() => normalizeKeyframes(effectiveKeyframes, defaultEasing), [effectiveKeyframes, defaultEasing]);
    useEffect(() => {
        if (!isPlaying || typeof window === "undefined") {
            return;
        }
        if (reducedMotion || typeof window.requestAnimationFrame !== "function") {
            const stepMs = 250;
            const intervalId = window.setInterval(() => {
                const delta = (stepMs * playbackSpeed) / safeDuration;
                let next = progressRef.current + delta;
                if (next >= 1) {
                    if (isLooping) {
                        next = next % 1;
                    }
                    else {
                        setProgress(1);
                        setPlaying(false);
                        return;
                    }
                }
                setProgress(next);
            }, stepMs);
            return () => window.clearInterval(intervalId);
        }
        let rafId = 0;
        let lastTime = performance.now();
        const tick = (now) => {
            const dt = Math.min(80, Math.max(0, now - lastTime));
            lastTime = now;
            const delta = (dt * playbackSpeed) / safeDuration;
            let next = progressRef.current + delta;
            if (next >= 1) {
                if (isLooping) {
                    next = next % 1;
                }
                else {
                    setProgress(1);
                    setPlaying(false);
                    return;
                }
            }
            setProgress(next);
            rafId = window.requestAnimationFrame(tick);
        };
        rafId = window.requestAnimationFrame(tick);
        return () => window.cancelAnimationFrame(rafId);
    }, [
        isPlaying,
        isLooping,
        playbackSpeed,
        safeDuration,
        reducedMotion,
        setPlaying,
        setProgress,
    ]);
    const evaluation = useMemo(() => evaluateMotionTimeline(normalizedKeyframes, currentProgress, defaultEasing), [normalizedKeyframes, currentProgress, defaultEasing]);
    const geometry = useMemo(() => buildMotionTimelineSvgGeometry(normalizedKeyframes, currentProgress, {
        width: 800,
        height: 196,
        padX: 40,
        padY: 28,
        samplesPerSegment: 32,
        defaultEasing,
    }), [normalizedKeyframes, currentProgress, defaultEasing]);
    const pfx = useComponentPixelFx({
        kind: "motion-timeline",
        fx,
        placement: "background",
    });
    const elapsedMs = Math.round(currentProgress * safeDuration);
    const clampedSegIndex = Math.min(Math.max(0, evaluation.segmentIndex), Math.max(0, geometry.segmentPaths.length - 1));
    const activeSegment = geometry.segmentPaths[clampedSegIndex];
    const inspectedSegment = activeSegment;
    const visiblePresets = useMemo(() => filterEasingPresets(presetCategory), [presetCategory]);
    const activePresetMeta = useMemo(() => getEasingPresetById(inspectedSegment?.easing ?? evaluation.easing), [inspectedSegment?.easing, evaluation.easing]);
    const allSegmentsShareEasing = useMemo(() => {
        if (geometry.segmentPaths.length === 0)
            return null;
        const first = geometry.segmentPaths[0].easing;
        return geometry.segmentPaths.every((seg) => seg.easing === first)
            ? first
            : null;
    }, [geometry.segmentPaths]);
    const handleTogglePlay = () => {
        if (!isPlaying && currentProgress >= 0.999) {
            setProgress(0);
        }
        const next = !isPlaying;
        setPlaying(next);
        triggerSfx(next ? "drawer-whoosh" : "click-soft");
    };
    const handleReset = () => {
        setPlaying(false);
        setProgress(0);
        triggerSfx("click-soft");
    };
    const handleJumpToKeyframe = (kf, idx) => {
        setPlaying(false);
        setProgress(kf.at);
        onKeyframeSelect?.(kf, idx);
        triggerSfx("toggle-pop");
    };
    const handleSelectEasingPreset = (preset) => {
        if (onApplyEasingPreset) {
            onApplyEasingPreset(preset.id, applyScope, clampedSegIndex);
        }
        else if (onSegmentEasingChange) {
            if (applyScope === "all") {
                for (let i = 0; i < geometry.segmentPaths.length; i += 1) {
                    onSegmentEasingChange(i, preset.id);
                }
            }
            else {
                onSegmentEasingChange(clampedSegIndex, preset.id);
            }
        }
        else {
            setLocalKeyframes((prev) => applyEasingPresetToKeyframes(prev ?? normalizedKeyframes, preset.id, applyScope, clampedSegIndex));
        }
        triggerSfx("toggle-pop");
    };
    const previewPuckLeft = `calc(14px + (${Math.max(-0.08, Math.min(1.08, evaluation.value)).toFixed(4)} * (100% - 56px)))`;
    const previewScale = (0.86 +
        Math.max(0, Math.min(1.2, evaluation.value)) * 0.24).toFixed(3);
    return (_jsxs("div", { ref: ref, "data-slot": "motion-timeline", "data-playing": isPlaying ? "true" : "false", "data-reduced-motion": reducedMotion ? "true" : "false", className: cn("mw-ui-motion-timeline", className), ...pfx.dataAttributes, ...pfx.handlers, ...props, children: [pfx.layer, _jsxs("div", { className: "mw-ui-motion-timeline-header", children: [_jsxs("div", { className: "mw-ui-motion-timeline-heading", children: [_jsx("h4", { className: "mw-ui-motion-timeline-title", children: title }), subtitle ? (_jsx("p", { className: "mw-ui-motion-timeline-subtitle", children: subtitle })) : null] }), _jsxs("div", { className: "mw-ui-motion-timeline-controls", role: "group", "aria-label": "Timeline playback controls", children: [_jsxs("button", { type: "button", className: "mw-ui-motion-timeline-play", "aria-pressed": isPlaying, "aria-label": isPlaying
                                    ? "Pause animation timeline"
                                    : "Play animation timeline", onClick: handleTogglePlay, children: [isPlaying ? (_jsxs("svg", { "aria-hidden": "true", viewBox: "0 0 16 16", width: "14", height: "14", fill: "currentColor", children: [_jsx("rect", { x: "3", y: "2.5", width: "3.5", height: "11", rx: "0.75" }), _jsx("rect", { x: "9.5", y: "2.5", width: "3.5", height: "11", rx: "0.75" })] })) : (_jsx("svg", { "aria-hidden": "true", viewBox: "0 0 16 16", width: "14", height: "14", fill: "currentColor", children: _jsx("path", { d: "M4 2.5L13.5 8L4 13.5V2.5Z" }) })), _jsx("span", { children: isPlaying ? "Pause" : "Play" })] }), _jsx("button", { type: "button", className: "mw-ui-motion-timeline-btn", "aria-label": "Reset timeline to start", onClick: handleReset, children: "Reset" }), controlledLoop === undefined ? (_jsx("button", { type: "button", className: "mw-ui-motion-timeline-btn", "data-active": isLooping ? "true" : "false", "aria-pressed": isLooping, onClick: () => {
                                    setUncontrolledLoop((prev) => !prev);
                                    triggerSfx("click-soft");
                                }, children: isLooping ? "Loop: On" : "Loop: Off" })) : null, controlledSpeed === undefined ? (_jsx("div", { className: "mw-ui-motion-timeline-speeds", role: "group", "aria-label": "Playback speed", children: SPEED_OPTIONS.map((rate) => (_jsxs("button", { type: "button", className: "mw-ui-motion-timeline-btn", "data-active": playbackSpeed === rate ? "true" : "false", "aria-pressed": playbackSpeed === rate, onClick: () => setUncontrolledSpeed(rate), children: [rate, "x"] }, rate))) })) : null] })] }), _jsxs("div", { className: "mw-ui-motion-timeline-stage", children: [_jsxs("svg", { viewBox: `0 0 ${geometry.width} ${geometry.height}`, className: "mw-ui-motion-timeline-svg", role: "img", "aria-label": `${title} easing curve visualization at ${Math.round(currentProgress * 100)}% progress`, children: [[0, 0.25, 0.5, 0.75, 1].map((tick) => {
                                const x = geometry.plotLeft +
                                    tick * (geometry.plotRight - geometry.plotLeft);
                                return (_jsxs("g", { children: [_jsx("line", { x1: x, y1: geometry.plotTop, x2: x, y2: geometry.plotBottom, className: "mw-ui-motion-timeline-grid-v" }), _jsxs("text", { x: x, y: geometry.height - 6, textAnchor: "middle", className: "mw-ui-motion-timeline-axis-label", children: [Math.round(tick * 100), "%"] })] }, tick));
                            }), _jsx("line", { x1: geometry.plotLeft, y1: geometry.oneY, x2: geometry.plotRight, y2: geometry.oneY, className: "mw-ui-motion-timeline-grid-h" }), _jsx("line", { x1: geometry.plotLeft, y1: (geometry.oneY + geometry.zeroY) / 2, x2: geometry.plotRight, y2: (geometry.oneY + geometry.zeroY) / 2, className: "mw-ui-motion-timeline-grid-h" }), _jsx("line", { x1: geometry.plotLeft, y1: geometry.zeroY, x2: geometry.plotRight, y2: geometry.zeroY, className: "mw-ui-motion-timeline-grid-h" }), _jsx("text", { x: geometry.plotLeft - 10, y: geometry.oneY + 3, textAnchor: "end", className: "mw-ui-motion-timeline-axis-label", children: "1.0" }), _jsx("text", { x: geometry.plotLeft - 10, y: geometry.zeroY + 3, textAnchor: "end", className: "mw-ui-motion-timeline-axis-label", children: "0.0" }), geometry.areaPathD ? (_jsx("path", { d: geometry.areaPathD, className: "mw-ui-motion-timeline-area" })) : null, geometry.segmentPaths.map((seg) => (_jsx("path", { d: seg.d, "data-segment-index": seg.index, "data-active": seg.index === evaluation.segmentIndex ? "true" : "false", className: "mw-ui-motion-timeline-segment-path" }, `${seg.fromId}-${seg.toId}`))), geometry.elapsedPathD ? (_jsx("path", { d: geometry.elapsedPathD, className: "mw-ui-motion-timeline-elapsed-path" })) : null, _jsx("line", { x1: geometry.playhead.x, y1: geometry.plotTop, x2: geometry.playhead.x, y2: geometry.plotBottom, className: "mw-ui-motion-timeline-playhead-line" }), geometry.keyframeNodes.map((node, idx) => {
                                const isReached = currentProgress + 0.001 >= node.at;
                                const isActive = evaluation.activeKeyframe.id === node.id;
                                const targetKf = normalizedKeyframes[idx];
                                return (_jsxs("g", { transform: `translate(${node.x.toFixed(2)}, ${node.y.toFixed(2)})`, className: "mw-ui-motion-timeline-node", "data-reached": isReached ? "true" : "false", "data-active": isActive ? "true" : "false", onClick: () => {
                                        if (targetKf)
                                            handleJumpToKeyframe(targetKf, idx);
                                    }, children: [_jsx("polygon", { points: "0,-6.5 6.5,0 0,6.5 -6.5,0", className: "mw-ui-motion-timeline-diamond" }), _jsx("text", { y: "-11", textAnchor: "middle", className: "mw-ui-motion-timeline-node-label", children: node.label })] }, node.id));
                            }), _jsx("circle", { cx: geometry.playhead.x, cy: geometry.playhead.y, r: "6", className: "mw-ui-motion-timeline-playhead-dot" })] }), _jsx("div", { className: "mw-ui-motion-timeline-scrubber-row", children: _jsx("input", { type: "range", min: 0, max: 1000, step: 1, value: Math.round(currentProgress * 1000), onChange: (event) => {
                                setPlaying(false);
                                setProgress(Number(event.target.value) / 1000);
                            }, "aria-label": "Scrub animation timeline progress", className: "mw-ui-motion-timeline-scrubber" }) }), _jsxs("div", { className: "mw-ui-motion-timeline-readout", role: "status", "aria-live": "off", children: [_jsxs("span", { children: ["time: ", _jsxs("strong", { children: [elapsedMs, "ms"] }), " / ", safeDuration, "ms"] }), _jsxs("span", { children: ["progress: ", _jsxs("strong", { children: [Math.round(currentProgress * 100), "%"] })] }), _jsxs("span", { children: ["value: ", _jsx("strong", { children: evaluation.value.toFixed(2) })] }), _jsxs("span", { children: ["easing: ", _jsx("strong", { children: evaluation.easing })] })] })] }), showPreview ? (_jsxs("div", { className: "mw-ui-motion-timeline-preview", "aria-label": "Live keyframe motion preview", children: [_jsx("span", { className: "mw-ui-motion-timeline-preview-label", children: "Live Keyframe Output" }), _jsxs("div", { className: "mw-ui-motion-timeline-preview-track", children: [normalizedKeyframes.map((kf) => (_jsx("span", { "aria-hidden": "true", className: "mw-ui-motion-timeline-preview-tick", style: {
                                    left: `calc(14px + (${kf.value.toFixed(4)} * (100% - 56px)) + 14px)`,
                                } }, `tick-${kf.id}`))), _jsx("div", { className: "mw-ui-motion-timeline-preview-puck", style: {
                                    left: previewPuckLeft,
                                    transform: `translateY(-50%) scale(${previewScale})`,
                                } })] })] })) : null, _jsx("div", { className: "mw-ui-motion-timeline-keyframes", role: "group", "aria-label": "Animation keyframes", children: normalizedKeyframes.map((kf, idx) => {
                    const isActive = evaluation.activeKeyframe.id === kf.id;
                    const isLast = idx === normalizedKeyframes.length - 1;
                    const kfMs = Math.round(kf.at * safeDuration);
                    return (_jsxs("button", { type: "button", className: "mw-ui-motion-timeline-kf-card", "data-active": isActive ? "true" : "false", "aria-pressed": isActive, onClick: () => handleJumpToKeyframe(kf, idx), children: [_jsxs("span", { className: "mw-ui-motion-timeline-kf-head", children: [_jsx("span", { className: "mw-ui-motion-timeline-kf-index", children: String(idx + 1).padStart(2, "0") }), _jsx("span", { className: "mw-ui-motion-timeline-kf-label", children: kf.label }), _jsxs("span", { className: "mw-ui-motion-timeline-kf-time", children: [kfMs, "ms"] })] }), _jsxs("span", { className: "mw-ui-motion-timeline-kf-meta", children: [_jsxs("span", { children: ["val ", kf.value.toFixed(2)] }), !isLast ? (_jsxs("span", { className: "mw-ui-motion-timeline-kf-easing", children: ["\u2192 ", kf.easing] })) : (_jsx("span", { className: "mw-ui-motion-timeline-kf-easing", children: "end" }))] })] }, kf.id));
                }) }), presetLibraryVisible ? (_jsxs("div", { className: "mw-ui-motion-timeline-presets", "data-slot": "motion-timeline-preset-library", children: [_jsxs("div", { className: "mw-ui-motion-timeline-presets-head", children: [_jsxs("div", { className: "mw-ui-motion-timeline-presets-meta", children: [_jsxs("span", { className: "mw-ui-motion-timeline-presets-title", children: ["Easing Curve Preset Library (", MOTION_EASING_PRESETS.length, ")"] }), _jsxs("span", { className: "mw-ui-motion-timeline-presets-hint", children: [applyScope === "all"
                                                ? "Select a curve to update all timeline segments instantly"
                                                : inspectedSegment
                                                    ? `Editing Segment ${inspectedSegment.index + 1} (${normalizedKeyframes[inspectedSegment.index]?.label} → ${normalizedKeyframes[inspectedSegment.index + 1]?.label})`
                                                    : "Select a curve", activePresetMeta
                                                ? ` · ${activePresetMeta.cssEquivalent}`
                                                : ""] })] }), _jsxs("div", { className: "mw-ui-motion-timeline-scope", role: "group", "aria-label": "Easing preset apply scope", children: [_jsx("button", { type: "button", className: "mw-ui-motion-timeline-btn", "data-active": applyScope === "all" ? "true" : "false", "aria-pressed": applyScope === "all", onClick: () => setApplyScope("all"), children: "All Segments" }), _jsx("button", { type: "button", className: "mw-ui-motion-timeline-btn", "data-active": applyScope === "segment" ? "true" : "false", "aria-pressed": applyScope === "segment", onClick: () => setApplyScope("segment"), children: "Active Segment" })] })] }), _jsx("div", { className: "mw-ui-motion-timeline-categories", role: "group", "aria-label": "Easing preset categories", children: MOTION_EASING_CATEGORIES.map((cat) => (_jsx("button", { type: "button", className: "mw-ui-motion-timeline-btn", "data-active": presetCategory === cat.id ? "true" : "false", "aria-pressed": presetCategory === cat.id, onClick: () => setPresetCategory(cat.id), children: cat.label }, cat.id))) }), _jsx("div", { className: "mw-ui-motion-timeline-preset-grid", role: "group", "aria-label": "Easing curve presets", children: visiblePresets.map((preset) => {
                            const isSelected = applyScope === "all"
                                ? allSegmentsShareEasing === preset.id
                                : inspectedSegment?.easing === preset.id;
                            const previewPath = buildEasingPreviewPathD(preset.id);
                            return (_jsxs("button", { type: "button", className: "mw-ui-motion-timeline-preset-card", "data-active": isSelected ? "true" : "false", "data-preset-id": preset.id, "aria-pressed": isSelected, title: preset.description, onClick: () => handleSelectEasingPreset(preset), children: [_jsxs("svg", { viewBox: "0 0 76 34", "aria-hidden": "true", className: "mw-ui-motion-timeline-preset-svg", children: [_jsx("line", { x1: "6", y1: "10", x2: "70", y2: "10", className: "mw-ui-motion-timeline-preset-guide" }), _jsx("line", { x1: "6", y1: "24", x2: "70", y2: "24", className: "mw-ui-motion-timeline-preset-guide" }), _jsx("path", { d: previewPath, className: "mw-ui-motion-timeline-preset-path" })] }), _jsx("span", { className: "mw-ui-motion-timeline-preset-name", children: preset.label }), _jsx("span", { className: "mw-ui-motion-timeline-preset-id", children: preset.id })] }, preset.id));
                        }) })] })) : null] }));
});
MotionTimeline.displayName = "MotionTimeline";
export { DEFAULT_MOTION_TIMELINE_KEYFRAMES, MOTION_EASING_CATEGORIES, MOTION_EASING_PRESETS, };




