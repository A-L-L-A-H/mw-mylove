"use client";
const DEFAULT_CAMERA_BOUNDS = {
    minX: -1,
    maxX: 1,
    minY: -1,
    maxY: 1,
    minZoom: 1,
    maxZoom: 1.35,
};
const IDENTITY_CAMERA = {
    x: 0,
    y: 0,
    zoom: 1,
};
const DEFAULT_PAN_STEP = 0.15;
const DEFAULT_ZOOM_STEP = 0.1;
const DEFAULT_POINTER_STRENGTH = 0.35;
const DEFAULT_SCROLL_STRENGTH = 0.25;
const DEFAULT_MAX_PARALLAX_SHIFT_PX = 24;
function clampNumber(value, min, max) {
    if (!Number.isFinite(value))
        return min;
    const clamped = Math.min(max, Math.max(min, value));
    return Object.is(clamped, -0) ? 0 : clamped;
}
function normalizeZero(value) {
    return Object.is(value, -0) ? 0 : value;
}
function resolveCameraBounds(bounds) {
    const minX = Number.isFinite(bounds?.minX)
        ? bounds.minX
        : DEFAULT_CAMERA_BOUNDS.minX;
    const maxX = Number.isFinite(bounds?.maxX)
        ? bounds.maxX
        : DEFAULT_CAMERA_BOUNDS.maxX;
    const minY = Number.isFinite(bounds?.minY)
        ? bounds.minY
        : DEFAULT_CAMERA_BOUNDS.minY;
    const maxY = Number.isFinite(bounds?.maxY)
        ? bounds.maxY
        : DEFAULT_CAMERA_BOUNDS.maxY;
    const minZoom = Number.isFinite(bounds?.minZoom) && bounds.minZoom > 0
        ? bounds.minZoom
        : DEFAULT_CAMERA_BOUNDS.minZoom;
    const maxZoom = Number.isFinite(bounds?.maxZoom) && bounds.maxZoom > 0
        ? bounds.maxZoom
        : DEFAULT_CAMERA_BOUNDS.maxZoom;
    return {
        minX: Math.min(minX, maxX),
        maxX: Math.max(minX, maxX),
        minY: Math.min(minY, maxY),
        maxY: Math.max(minY, maxY),
        minZoom: Math.min(minZoom, maxZoom),
        maxZoom: Math.max(minZoom, maxZoom),
    };
}
function clampCameraState(candidate, bounds) {
    const baseX = candidate.x ?? 0;
    const baseY = candidate.y ?? 0;
    const baseZoom = candidate.zoom ?? 1;
    return {
        x: clampNumber(baseX, bounds.minX, bounds.maxX),
        y: clampNumber(baseY, bounds.minY, bounds.maxY),
        zoom: clampNumber(baseZoom, bounds.minZoom, bounds.maxZoom),
    };
}
function isSameCamera(first, second) {
    return (first.x === second.x && first.y === second.y && first.zoom === second.zoom);
}
export function computeLayerParallax(camera, parallax, options) {
    if (options?.reducedMotion || options?.operationalMode) {
        return { translateX: 0, translateY: 0 };
    }
    const maxShiftPx = typeof options?.maxShiftPx === "number" &&
        Number.isFinite(options.maxShiftPx) &&
        options.maxShiftPx >= 0
        ? options.maxShiftPx
        : DEFAULT_MAX_PARALLAX_SHIFT_PX;
    const factorX = clampNumber(parallax.x, -1, 1);
    const factorY = clampNumber(parallax.y, -1, 1);
    const translateX = normalizeZero(-camera.x * factorX * maxShiftPx);
    const translateY = normalizeZero(-camera.y * factorY * maxShiftPx);
    return { translateX, translateY };
}
export function applyKeyboardCameraAction(state, key, bounds, options) {
    if (options?.reducedMotion || options?.operationalMode) {
        return { handled: false, state: IDENTITY_CAMERA };
    }
    const resolvedBounds = resolveCameraBounds(bounds);
    const panStep = typeof options?.panStep === "number" &&
        Number.isFinite(options.panStep) &&
        options.panStep > 0
        ? options.panStep
        : DEFAULT_PAN_STEP;
    const zoomStep = typeof options?.zoomStep === "number" &&
        Number.isFinite(options.zoomStep) &&
        options.zoomStep > 0
        ? options.zoomStep
        : DEFAULT_ZOOM_STEP;
    switch (key) {
        case "ArrowLeft":
            return {
                handled: true,
                state: clampCameraState({ x: state.x - panStep, y: state.y, zoom: state.zoom }, resolvedBounds),
            };
        case "ArrowRight":
            return {
                handled: true,
                state: clampCameraState({ x: state.x + panStep, y: state.y, zoom: state.zoom }, resolvedBounds),
            };
        case "ArrowUp":
            return {
                handled: true,
                state: clampCameraState({ x: state.x, y: state.y - panStep, zoom: state.zoom }, resolvedBounds),
            };
        case "ArrowDown":
            return {
                handled: true,
                state: clampCameraState({ x: state.x, y: state.y + panStep, zoom: state.zoom }, resolvedBounds),
            };
        case "+":
        case "=":
            return {
                handled: true,
                state: clampCameraState({ x: state.x, y: state.y, zoom: state.zoom + zoomStep }, resolvedBounds),
            };
        case "-":
        case "_":
            return {
                handled: true,
                state: clampCameraState({ x: state.x, y: state.y, zoom: state.zoom - zoomStep }, resolvedBounds),
            };
        case "0":
        case "Home":
            return {
                handled: true,
                state: clampCameraState(IDENTITY_CAMERA, resolvedBounds),
            };
        default:
            return {
                handled: false,
                state: clampCameraState(state, resolvedBounds),
            };
    }
}
export function createSceneCameraController(options = {}) {
    const bounds = resolveCameraBounds(options.bounds);
    const pointerStrength = clampNumber(options.pointerStrength ?? DEFAULT_POINTER_STRENGTH, 0, 1);
    const scrollStrength = clampNumber(options.scrollStrength ?? DEFAULT_SCROLL_STRENGTH, 0, 1);
    const panStep = typeof options.panStep === "number" &&
        Number.isFinite(options.panStep) &&
        options.panStep > 0
        ? options.panStep
        : DEFAULT_PAN_STEP;
    const zoomStep = typeof options.zoomStep === "number" &&
        Number.isFinite(options.zoomStep) &&
        options.zoomStep > 0
        ? options.zoomStep
        : DEFAULT_ZOOM_STEP;
    let reducedMotion = Boolean(options.reducedMotion);
    let operationalMode = Boolean(options.operationalMode);
    let manualState = clampCameraState(options.initial ?? IDENTITY_CAMERA, bounds);
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let scrollOffsetY = 0;
    let disposed = false;
    const listeners = new Set();
    function computeRawState() {
        return clampCameraState({
            x: manualState.x + pointerOffsetX,
            y: manualState.y + pointerOffsetY + scrollOffsetY,
            zoom: manualState.zoom,
        }, bounds);
    }
    function computeEffectiveState() {
        if (reducedMotion || operationalMode) {
            return IDENTITY_CAMERA;
        }
        return computeRawState();
    }
    let lastEmittedState = computeEffectiveState();
    function notifyIfChanged() {
        const nextState = computeEffectiveState();
        if (!disposed && !isSameCamera(lastEmittedState, nextState)) {
            lastEmittedState = nextState;
            for (const listener of listeners) {
                listener(nextState);
            }
        }
        else {
            lastEmittedState = nextState;
        }
        return nextState;
    }
    return {
        getState() {
            return computeEffectiveState();
        },
        getRawState() {
            return computeRawState();
        },
        getBounds() {
            return bounds;
        },
        setCamera(next) {
            if (disposed)
                return computeEffectiveState();
            manualState = clampCameraState({
                x: next.x ?? manualState.x,
                y: next.y ?? manualState.y,
                zoom: next.zoom ?? manualState.zoom,
            }, bounds);
            return notifyIfChanged();
        },
        panBy(deltaX, deltaY) {
            if (disposed)
                return computeEffectiveState();
            const safeDeltaX = Number.isFinite(deltaX) ? deltaX : 0;
            const safeDeltaY = Number.isFinite(deltaY) ? deltaY : 0;
            manualState = clampCameraState({
                x: manualState.x + safeDeltaX,
                y: manualState.y + safeDeltaY,
                zoom: manualState.zoom,
            }, bounds);
            return notifyIfChanged();
        },
        zoomBy(deltaZoom) {
            if (disposed)
                return computeEffectiveState();
            const safeDelta = Number.isFinite(deltaZoom) ? deltaZoom : 0;
            manualState = clampCameraState({
                x: manualState.x,
                y: manualState.y,
                zoom: manualState.zoom + safeDelta,
            }, bounds);
            return notifyIfChanged();
        },
        setPointer(normalizedX, normalizedY) {
            if (disposed)
                return computeEffectiveState();
            const clampedX = clampNumber(normalizedX, -1, 1);
            const clampedY = clampNumber(normalizedY, -1, 1);
            pointerOffsetX = normalizeZero(clampedX * pointerStrength);
            pointerOffsetY = normalizeZero(clampedY * pointerStrength);
            return notifyIfChanged();
        },
        setScrollProgress(progress) {
            if (disposed)
                return computeEffectiveState();
            const clampedProgress = clampNumber(progress, 0, 1);
            const centered = clampedProgress * 2 - 1;
            scrollOffsetY = normalizeZero(centered * scrollStrength);
            return notifyIfChanged();
        },
        setReducedMotion(reduced) {
            if (disposed)
                return computeEffectiveState();
            reducedMotion = Boolean(reduced);
            return notifyIfChanged();
        },
        setOperationalMode(operational) {
            if (disposed)
                return computeEffectiveState();
            operationalMode = Boolean(operational);
            return notifyIfChanged();
        },
        handleKeyDown(event) {
            if (disposed) {
                return { handled: false, state: computeEffectiveState() };
            }
            const result = applyKeyboardCameraAction(manualState, event.key, bounds, {
                panStep,
                zoomStep,
                reducedMotion,
                operationalMode,
            });
            if (result.handled) {
                event.preventDefault?.();
                if (event.key === "0" || event.key === "Home") {
                    pointerOffsetX = 0;
                    pointerOffsetY = 0;
                    scrollOffsetY = 0;
                }
                manualState = result.state;
                return { handled: true, state: notifyIfChanged() };
            }
            return { handled: false, state: computeEffectiveState() };
        },
        reset() {
            if (disposed)
                return computeEffectiveState();
            manualState = clampCameraState(IDENTITY_CAMERA, bounds);
            pointerOffsetX = 0;
            pointerOffsetY = 0;
            scrollOffsetY = 0;
            return notifyIfChanged();
        },
        computeParallax(parallax, maxShiftPx) {
            return computeLayerParallax(computeEffectiveState(), parallax, {
                reducedMotion,
                operationalMode,
                maxShiftPx,
            });
        },
        subscribe(listener) {
            if (disposed)
                return () => { };
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        dispose() {
            disposed = true;
            listeners.clear();
        },
    };
}





