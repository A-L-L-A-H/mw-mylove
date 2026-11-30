"use client";
export function createSceneTimeline(config) {
    const total = Math.max(1, config.totalDurationMs);
    let timeMs = 0;
    let status = "idle";
    const listeners = new Set();
    function emit() {
        const snap = { status, timeMs };
        for (const fn of listeners)
            fn(snap);
    }
    return {
        getState() {
            return { status, timeMs };
        },
        seek(ms) {
            timeMs = Math.max(0, Math.min(total, Math.round(ms)));
            status = timeMs >= total ? "completed" : timeMs > 0 ? "running" : "idle";
            emit();
        },
        advance(deltaMs) {
            timeMs = Math.max(0, Math.min(total, Math.round(timeMs + deltaMs)));
            status = timeMs >= total ? "completed" : "running";
            emit();
        },
        restart() {
            timeMs = 0;
            status = "running";
            emit();
        },
        complete() {
            timeMs = total;
            status = "completed";
            emit();
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        dispose() {
            listeners.clear();
        },
    };
}





