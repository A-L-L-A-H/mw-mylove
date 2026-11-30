"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Button } from "./button.js";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function CharacterPreview({ clipId, fallbackAsset, frames, fx = "auto", className = "", }) {
    const [playing, setPlaying] = useState(true);
    const [frameIndex, setFrameIndex] = useState(0);
    const pfx = useComponentPixelFx({
        kind: "character-preview",
        fx,
        placement: "background",
    });
    useEffect(() => {
        if (!playing || frames.length <= 1)
            return;
        const timer = window.setInterval(() => {
            setFrameIndex((i) => (i + 1) % frames.length);
        }, 360);
        return () => window.clearInterval(timer);
    }, [playing, frames.length]);
    const activeSrc = frames[frameIndex] ?? frames[0] ?? fallbackAsset;
    return (_jsxs("div", { className: cn("mw-ui-character-preview", className), "data-clip-id": clipId, ...pfx.dataAttributes, ...pfx.handlers, style: { display: "grid", gap: "0.65rem", justifyItems: "center" }, children: [_jsxs("div", { style: {
                    position: "relative",
                    overflow: "hidden",
                    width: "100%",
                    minHeight: "10rem",
                    display: "grid",
                    placeItems: "center",
                    border: "1.5px solid var(--mw-border)",
                    background: "var(--mw-surface-muted)",
                    padding: "0.75rem",
                }, children: [pfx.layer, _jsx("img", { src: activeSrc, alt: `Preview frame for ${clipId}`, style: { maxHeight: "9rem", width: "auto", objectFit: "contain" } })] }), _jsxs("div", { style: { display: "flex", alignItems: "center", gap: "0.5rem" }, children: [_jsx(Button, { size: "xs", variant: "outline", onClick: () => setPlaying((p) => !p), children: playing ? "Pause" : "Play" }), _jsxs("small", { style: { color: "var(--mw-muted-foreground)", fontFamily: "var(--mw-font-mono)" }, children: ["Frame ", frameIndex + 1, "/", Math.max(1, frames.length)] })] })] }));
}





