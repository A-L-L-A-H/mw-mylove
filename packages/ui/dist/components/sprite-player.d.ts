import { type CSSProperties } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type SpriteClipMetadata = {
    id: string;
    frames: readonly string[];
    fps?: number;
    durationMs?: number;
    loop?: boolean;
    pingPong?: boolean;
    fallbackAsset?: string;
    width?: number;
    height?: number;
};
export type SpriteSheetAtlas = {
    src: string;
    columns: number;
    rows: number;
    frameWidth: number;
    frameHeight: number;
    frameCount?: number;
};
export type SpritePlayerProps = {
    clip: SpriteClipMetadata;
    spriteSheet?: SpriteSheetAtlas;
    label?: string;
    scale?: number;
    playing?: boolean;
    reducedMotion?: boolean;
    fx?: PixelFxProp;
    frameStyle?: CSSProperties;
    className?: string;
};
export declare function SpritePlayer({ clip, spriteSheet, label, scale, playing, reducedMotion, fx, frameStyle, className, }: SpritePlayerProps): import("react").JSX.Element;
