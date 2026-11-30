"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useState, } from "react";
import { Button } from "./button.js";
import { useComponentPixelFx } from "../pixelfx.js";
const SoundContext = createContext({
    enabled: false,
    setEnabled: () => { },
    toggle: () => { },
    play: () => { },
});
export function SoundProvider({ defaultEnabled = false, children, }) {
    const [enabled, setEnabled] = useState(defaultEnabled);
    const play = useCallback((cue) => {
        if (!enabled || typeof window === "undefined")
            return;
        const AudioCtx = window.AudioContext ||
            window
                .webkitAudioContext;
        if (!AudioCtx)
            return;
        try {
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = cue === "alert" ? "sawtooth" : "triangle";
            osc.frequency.value =
                cue === "success" ? 660 : cue === "alert" ? 280 : 480;
            gain.gain.value = 0.05;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.12);
        }
        catch {
            // Ignore blocked audio context
        }
    }, [enabled]);
    const toggle = useCallback(() => setEnabled((prev) => !prev), []);
    return (_jsx(SoundContext.Provider, { value: { enabled, setEnabled, toggle, play }, children: children }));
}
export function useSfx() {
    return useContext(SoundContext);
}
export function SoundToggle({ fx = "auto" } = {}) {
    const { enabled, toggle } = useSfx();
    const pfx = useComponentPixelFx({ kind: "audio", fx });
    return (_jsx(Button, { variant: enabled ? "magenta" : "outline", size: "sm", fx: fx, ...pfx.dataAttributes, "aria-pressed": enabled, onClick: toggle, children: enabled ? "SFX On" : "SFX Muted" }));
}





