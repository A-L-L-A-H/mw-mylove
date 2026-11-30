import type { HTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface ArtworkFrameProps extends HTMLAttributes<HTMLElement> {
    shape?: "portrait" | "landscape" | "square" | "default";
    frame?: "line" | "torn" | "scuffed" | "grunge";
    animeEffect?: "none" | "slash" | "impact";
    caption?: string;
    fx?: PixelFxProp;
}
export declare function ArtworkFrame({ shape, frame, animeEffect, caption, fx, className, children, ...props }: ArtworkFrameProps): import("react").JSX.Element;
