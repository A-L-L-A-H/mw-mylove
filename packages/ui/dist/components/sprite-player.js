"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useComponentPixelFx } from "../pixelfx.js";
import { cn } from "../utils.js";
export function SpritePlayer({ clip, spriteSheet, label, scale = 1, playing = true, reducedMotion = false, fx = "auto", frameStyle, className = "", }) {
    const totalFrames = spriteSheet
        ? spriteSheet.frameCount ?? spriteSheet.columns * spriteSheet.rows
        : clip.frames.length;
    const [frameIndex, setFrameIndex] = useState(0);
    const pfx = useComponentPixelFx({
        kind: "sprite-player",
        fx: reducedMotion ? false : fx,
        placement: "background",
    });
    useEffect(() => {
        setFrameIndex(0);
    }, [clip.id, spriteSheet?.src]);
    useEffect(() => {
        if (!playing || reducedMotion || totalFrames <= 1)
            return;
        const effectiveFps = clip.fps ??
            (clip.durationMs && clip.durationMs > 0
                ? (totalFrames * 1000) / clip.durationMs
                : 8);
        const intervalMs = Math.max(40, Math.round(1000 / Math.max(1, effectiveFps)));
        let dir = 1;
        const timer = window.setInterval(() => {
            setFrameIndex((prev) => {
                if (clip.pingPong) {
                    const next = prev + dir;
                    if (next >= totalFrames - 1) {
                        dir = -1;
                        return totalFrames - 1;
                    }
                    if (next <= 0) {
                        dir = 1;
                        return 0;
                    }
                    return next;
                }
                const next = prev + 1;
                if (next >= totalFrames) {
                    return clip.loop === false ? totalFrames - 1 : 0;
                }
                return next;
            });
        }, intervalMs);
        return () => window.clearInterval(timer);
    }, [playing, reducedMotion, totalFrames, clip.fps, clip.loop, clip.pingPong]);
    const width = Math.round((spriteSheet?.frameWidth ?? clip.width ?? 160) * scale);
    const height = Math.round((spriteSheet?.frameHeight ?? clip.height ?? 160) * scale);
    if (spriteSheet) {
        const col = frameIndex % spriteSheet.columns;
        const row = Math.floor(frameIndex / spriteSheet.columns);
        return (_jsx("div", { role: "img", "aria-label": label ?? clip.id, "data-sprite-clip": clip.id, "data-frame-index": frameIndex, "data-playing": playing && !reducedMotion ? "true" : "false", className: cn("mw-ui-sprite-player", className), ...pfx.dataAttributes, ...pfx.handlers, style: {
                position: "relative",
                width: `${width}px`,
                height: `${height}px`,
                backgroundImage: `url(${spriteSheet.src})`,
                backgroundRepeat: "no-repeat",
                backgroundSize: `${spriteSheet.columns * width}px ${spriteSheet.rows * height}px`,
                backgroundPosition: `${-col * width}px ${-row * height}px`,
                imageRendering: "auto",
                ...frameStyle,
            }, children: pfx.layer }));
    }
    const frameSrc = (reducedMotion ? clip.fallbackAsset : undefined) ??
        clip.frames[frameIndex] ??
        clip.frames[0] ??
        clip.fallbackAsset ??
        "";
    return (_jsxs("div", { className: cn("mw-ui-sprite-player", className), "data-sprite-clip": clip.id, "data-frame-index": frameIndex, "data-playing": playing && !reducedMotion ? "true" : "false", ...pfx.dataAttributes, ...pfx.handlers, style: {
            position: "relative",
            overflow: "hidden",
            display: "inline-grid",
            placeItems: "center",
            width: `${width}px`,
            height: `${height}px`,
        }, children: [pfx.layer, _jsx("img", { src: frameSrc, alt: label ?? clip.id, style: {
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    ...frameStyle,
                } })] }));
}





