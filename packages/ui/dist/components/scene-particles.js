"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { PixelFxCanvas } from "../pixelfx.js";
import { resolveSceneParticleFx, } from "../pixelfx-registry.js";
export function SceneParticles({ preset, intensity = "medium", paletteId, reducedMotion = false, style, className = "", }) {
    const resolved = resolveSceneParticleFx(preset, intensity);
    return (_jsx("div", { className: `mw-ui-scene-particles ${className}`.trim(), "data-preset": preset, "data-intensity": intensity, "data-reduced-motion": reducedMotion ? "true" : "false", "data-pixelfx": resolved.effectId, "aria-hidden": "true", style: style, children: _jsx(PixelFxCanvas, { effectId: resolved.effectId, paletteId: paletteId ?? resolved.paletteId, layer: resolved.layer, loop: true, active: true, reducedMotion: reducedMotion, speed: resolved.speed, seed: resolved.seed, lightK: resolved.lightK, className: "mw-ui-scene-particles-canvas", style: { opacity: resolved.opacity } }) }));
}





