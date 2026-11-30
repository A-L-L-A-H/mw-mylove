import type { CSSProperties } from "react";
import { type EmpirePaletteId, type SceneParticleIntensityKey, type SceneParticlePresetKey } from "../pixelfx-registry.js";
export type SceneParticlePreset = SceneParticlePresetKey;
export type SceneParticleIntensity = SceneParticleIntensityKey;
export type SceneParticlesProps = {
    preset: SceneParticlePreset;
    intensity?: SceneParticleIntensity;
    paletteId?: EmpirePaletteId;
    reducedMotion?: boolean;
    style?: CSSProperties;
    className?: string;
};
export declare function SceneParticles({ preset, intensity, paletteId, reducedMotion, style, className, }: SceneParticlesProps): import("react").JSX.Element;
