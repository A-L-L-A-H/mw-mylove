import type { HTMLAttributes } from "react";
import { type EmpirePaletteId, type PixelFxEffectId } from "../pixelfx-registry.js";
export type SpinnerSize = "sm" | "md" | "lg";
export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
    size?: SpinnerSize;
    label?: string;
    showLabel?: boolean;
    fx?: PixelFxEffectId | "auto" | false;
    fxPalette?: EmpirePaletteId;
}
export declare function Spinner({ size, label, showLabel, fx, fxPalette, className, ...props }: SpinnerProps): import("react").JSX.Element;
