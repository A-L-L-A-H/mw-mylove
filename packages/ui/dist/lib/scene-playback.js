"use client";
import { useCallback, useEffect, useRef, useState, } from "react";
import { getActiveSceneHarness } from "./scene-test-harness.js";
function normalizeDuration(durationMs) {
    if (typeof durationMs === "number" &&
        Number.isFinite(durationMs) &&
        durationMs > 0) {
        return durationMs;
    }
    return null;
}
function clampInitialTime(value, durationMs) {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
        return 0;
    }
    if (durationMs !== null) {
        return Math.min(durationMs, value);
    }
    return value;
}
function getDefaultScheduler() {
    const globalScope = globalThis;
    return {
        requestAnimationFrame: typeof globalScope.requestAnimationFrame === "function"
            ? globalScope.requestAnimationFrame.bind(globalScope)
            : undefined,
        cancelAnimationFrame: typeof globalScope.cancelAnimationFrame === "function"
            ? globalScope.cancelAnimationFrame.bind(globalScope)
            : undefined,
        now: typeof globalScope.performance?.now === "function"
            ? () => globalScope.performance.now()
            : () => Date.now(),
    };
}
export function createScenePlaybackController(options = {}) {
    const durationMs = normalizeDuration(options.durationMs);
    const loop = options.loop ?? durationMs !== null;
    const playbackRate = typeof options.playbackRate === "number" &&
        Number.isFinite(options.playbackRate) &&
        options.playbackRate > 0
        ? options.playbackRate
        : 1;
    const pauseOffscreen = options.pauseOffscreen !== false;
    const staticFallbackTimeMs = clampInitialTime(options.staticFallbackTimeMs ?? 0, durationMs);
    const scheduler = options.scheduler ?? getDefaultScheduler();
    let reducedMotion = Boolean(options.reducedMotion);
    let visible = options.visible ?? true;
    let documentHidden = Boolean(options.documentHidden);
    let requestedPlaying = Boolean(options.autoPlay);
    let completed = false;
    let disposed = false;
    let timeMs = reducedMotion
        ? staticFallbackTimeMs
        : clampInitialTime(options.initialTimeMs ?? 0, durationMs);
    let rafHandle = null;
    let lastFrameTimestamp = null;
    const listeners = new Set();
    const observerCleanups = new Set();
    function computeEffectiveState() {
        if (disposed)
            return "disposed";
        if (reducedMotion)
            return "static";
        if (completed)
            return "completed";
        if (!requestedPlaying) {
            return timeMs === 0 ? "idle" : "paused";
        }
        if (pauseOffscreen && (!visible || documentHidden)) {
            return "paused";
        }
        return "playing";
    }
    function computeActiveHandleCount() {
        return observerCleanups.size + (rafHandle !== null ? 1 : 0);
    }
    function buildSnapshot() {
        const effectiveState = computeEffectiveState();
        const effectiveTimeMs = reducedMotion ? staticFallbackTimeMs : timeMs;
        const progress = durationMs !== null && durationMs > 0
            ? Math.min(1, Math.max(0, effectiveTimeMs / durationMs))
            : 0;
        return {
            timeMs: effectiveTimeMs,
            durationMs,
            progress,
            requestedPlaying,
            effectiveState,
            reducedMotion,
            visible,
            documentHidden,
            disposed,
            activeHandleCount: computeActiveHandleCount(),
        };
    }
    function notify() {
        const snapshot = buildSnapshot();
        if (!disposed) {
            for (const listener of listeners) {
                listener(snapshot);
            }
        }
        return snapshot;
    }
    function cancelScheduledFrame() {
        if (rafHandle !== null) {
            scheduler.cancelAnimationFrame?.(rafHandle);
            rafHandle = null;
            lastFrameTimestamp = null;
        }
    }
    function advanceInternal(deltaMs) {
        if (disposed || reducedMotion) {
            timeMs = staticFallbackTimeMs;
            return;
        }
        if (computeEffectiveState() !== "playing") {
            return;
        }
        const safeDelta = Number.isFinite(deltaMs) && deltaMs > 0 ? deltaMs * playbackRate : 0;
        if (safeDelta === 0)
            return;
        const nextTime = timeMs + safeDelta;
        if (durationMs !== null) {
            if (loop) {
                timeMs = ((nextTime % durationMs) + durationMs) % durationMs;
            }
            else if (nextTime >= durationMs) {
                timeMs = durationMs;
                completed = true;
                requestedPlaying = false;
                cancelScheduledFrame();
            }
            else {
                timeMs = nextTime;
            }
        }
        else {
            timeMs = nextTime;
        }
    }
    function onAnimationFrame(timestamp) {
        rafHandle = null;
        if (disposed || computeEffectiveState() !== "playing") {
            lastFrameTimestamp = null;
            return;
        }
        const previousTimestamp = lastFrameTimestamp;
        lastFrameTimestamp = timestamp;
        if (previousTimestamp !== null) {
            const deltaMs = Math.max(0, timestamp - previousTimestamp);
            advanceInternal(deltaMs);
            notify();
        }
        syncAnimationLoop();
    }
    function syncAnimationLoop() {
        if (disposed || computeEffectiveState() !== "playing") {
            cancelScheduledFrame();
            return;
        }
        if (rafHandle === null &&
            typeof scheduler.requestAnimationFrame === "function") {
            lastFrameTimestamp = null;
            rafHandle = scheduler.requestAnimationFrame(onAnimationFrame);
        }
    }
    syncAnimationLoop();
    return {
        play() {
            if (disposed)
                return;
            if (completed) {
                timeMs = 0;
                completed = false;
            }
            requestedPlaying = true;
            if (reducedMotion) {
                timeMs = staticFallbackTimeMs;
                cancelScheduledFrame();
            }
            else {
                syncAnimationLoop();
            }
            notify();
        },
        pause() {
            if (disposed)
                return;
            requestedPlaying = false;
            cancelScheduledFrame();
            notify();
        },
        seek(targetTimeMs) {
            if (disposed)
                return;
            if (reducedMotion) {
                timeMs = staticFallbackTimeMs;
                notify();
                return;
            }
            const safeTarget = Number.isFinite(targetTimeMs) && targetTimeMs > 0 ? targetTimeMs : 0;
            if (durationMs !== null) {
                if (loop && safeTarget >= durationMs) {
                    timeMs = safeTarget % durationMs;
                    completed = false;
                }
                else {
                    timeMs = Math.min(durationMs, safeTarget);
                    completed = !loop && timeMs >= durationMs;
                    if (completed) {
                        requestedPlaying = false;
                        cancelScheduledFrame();
                    }
                }
            }
            else {
                timeMs = safeTarget;
                completed = false;
            }
            syncAnimationLoop();
            notify();
        },
        reset() {
            if (disposed)
                return;
            requestedPlaying = false;
            completed = false;
            timeMs = reducedMotion ? staticFallbackTimeMs : 0;
            cancelScheduledFrame();
            notify();
        },
        step(deltaMs) {
            if (disposed)
                return buildSnapshot();
            advanceInternal(deltaMs);
            return notify();
        },
        setReducedMotion(reduced) {
            if (disposed)
                return;
            const nextReduced = Boolean(reduced);
            if (nextReduced === reducedMotion)
                return;
            reducedMotion = nextReduced;
            if (reducedMotion) {
                timeMs = staticFallbackTimeMs;
                cancelScheduledFrame();
            }
            else {
                syncAnimationLoop();
            }
            notify();
        },
        setVisible(nextVisible) {
            if (disposed)
                return;
            const coerced = Boolean(nextVisible);
            if (coerced === visible)
                return;
            visible = coerced;
            syncAnimationLoop();
            notify();
        },
        setDocumentHidden(hidden) {
            if (disposed)
                return;
            const coerced = Boolean(hidden);
            if (coerced === documentHidden)
                return;
            documentHidden = coerced;
            syncAnimationLoop();
            notify();
        },
        subscribe(listener) {
            if (disposed)
                return () => { };
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        getSnapshot() {
            return buildSnapshot();
        },
        attachObservers(element, win) {
            if (disposed)
                return () => { };
            const hostWindow = win ??
                (typeof window !== "undefined"
                    ? window
                    : undefined);
            const localCleanups = [];
            const registerCleanup = (cleanup) => {
                let cleaned = false;
                const wrapped = () => {
                    if (cleaned)
                        return;
                    cleaned = true;
                    observerCleanups.delete(wrapped);
                    cleanup();
                };
                observerCleanups.add(wrapped);
                localCleanups.push(wrapped);
            };
            const IntersectionCtor = hostWindow?.IntersectionObserver ??
                (typeof IntersectionObserver !== "undefined"
                    ? IntersectionObserver
                    : undefined);
            if (element && IntersectionCtor) {
                const observer = new IntersectionCtor((entries) => {
                    const entry = entries[0];
                    if (!entry)
                        return;
                    const isIntersecting = entry.isIntersecting &&
                        (entry.intersectionRatio === undefined ||
                            entry.intersectionRatio > 0);
                    this.setVisible(isIntersecting);
                }, { threshold: 0 });
                observer.observe(element);
                registerCleanup(() => observer.disconnect());
            }
            const doc = hostWindow?.document;
            if (doc) {
                if (typeof doc.hidden === "boolean") {
                    documentHidden = doc.hidden;
                }
                const onVisibilityChange = () => {
                    this.setDocumentHidden(Boolean(doc.hidden));
                };
                doc.addEventListener("visibilitychange", onVisibilityChange);
                registerCleanup(() => doc.removeEventListener("visibilitychange", onVisibilityChange));
            }
            if (typeof hostWindow?.matchMedia === "function") {
                const mediaQuery = hostWindow.matchMedia("(prefers-reduced-motion: reduce)");
                if (typeof mediaQuery.matches === "boolean" &&
                    options.reducedMotion === undefined) {
                    reducedMotion = mediaQuery.matches;
                    if (reducedMotion) {
                        timeMs = staticFallbackTimeMs;
                    }
                }
                const onReducedMotionChange = (event) => {
                    this.setReducedMotion(Boolean(event.matches));
                };
                if (typeof mediaQuery.addEventListener === "function") {
                    mediaQuery.addEventListener("change", onReducedMotionChange);
                    registerCleanup(() => {
                        mediaQuery.removeEventListener?.("change", onReducedMotionChange);
                    });
                }
                else if (typeof mediaQuery.addListener === "function") {
                    mediaQuery.addListener(onReducedMotionChange);
                    registerCleanup(() => {
                        mediaQuery.removeListener?.(onReducedMotionChange);
                    });
                }
            }
            syncAnimationLoop();
            notify();
            return () => {
                for (const cleanup of localCleanups) {
                    cleanup();
                }
                notify();
            };
        },
        dispose() {
            if (disposed)
                return;
            disposed = true;
            requestedPlaying = false;
            cancelScheduledFrame();
            for (const cleanup of Array.from(observerCleanups)) {
                cleanup();
            }
            observerCleanups.clear();
            listeners.clear();
        },
    };
}
export function useScenePlayback(options = {}) {
    const harness = options.respectHarness === false ? null : getActiveSceneHarness();
    const effectiveReducedMotion = options.reducedMotion ?? harness?.reducedMotion ?? false;
    const effectiveInitialTimeMs = harness?.fixedTimeMs ?? options.initialTimeMs ?? 0;
    const effectiveAutoPlay = harness?.paused === true || harness?.fixedTimeMs !== undefined
        ? false
        : Boolean(options.autoPlay);
    const controllerRef = useRef(null);
    const disposeTimerRef = useRef(null);
    if (controllerRef.current === null) {
        controllerRef.current = createScenePlaybackController({
            durationMs: options.durationMs,
            loop: options.loop,
            playbackRate: options.playbackRate,
            initialTimeMs: effectiveInitialTimeMs,
            autoPlay: effectiveAutoPlay,
            reducedMotion: effectiveReducedMotion,
            pauseOffscreen: options.pauseOffscreen,
            visible: options.visible,
            documentHidden: options.documentHidden,
            staticFallbackTimeMs: options.staticFallbackTimeMs,
            scheduler: options.scheduler,
        });
    }
    const controller = controllerRef.current;
    const [snapshot, setSnapshot] = useState(() => controller.getSnapshot());
    const [observedElement, setObservedElement] = useState(null);
    const ref = useCallback((element) => {
        setObservedElement(element);
    }, []);
    useEffect(() => {
        controller.setReducedMotion(effectiveReducedMotion);
    }, [controller, effectiveReducedMotion]);
    useEffect(() => {
        const unsubscribe = controller.subscribe(setSnapshot);
        setSnapshot(controller.getSnapshot());
        return unsubscribe;
    }, [controller]);
    useEffect(() => {
        const target = options.targetRef?.current ?? observedElement;
        const detach = controller.attachObservers(target);
        return () => {
            detach();
        };
    }, [controller, observedElement, options.targetRef]);
    useEffect(() => {
        if (disposeTimerRef.current !== null) {
            clearTimeout(disposeTimerRef.current);
            disposeTimerRef.current = null;
        }
        return () => {
            // React Strict Mode runs an effect cleanup/setup pair on mount in development.
            // Defer disposal one task so that replay can reattach observers to this controller;
            // a real unmount still disposes promptly and releases the animation frame.
            disposeTimerRef.current = setTimeout(() => {
                if (controllerRef.current === controller)
                    controller.dispose();
                disposeTimerRef.current = null;
            }, 0);
        };
    }, [controller]);
    return {
        snapshot,
        controller,
        ref,
    };
}





