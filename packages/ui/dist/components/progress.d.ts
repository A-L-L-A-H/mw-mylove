import { type HTMLAttributes } from "react";
import { type EmpirePaletteId, type PixelFxEffectId } from "../pixelfx-registry.js";
export type ProgressVariant = "default" | "magenta" | "cyan" | "success" | "warning" | "destructive";
export type ProgressSize = "sm" | "md" | "lg";
export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
    value?: number;
    max?: number;
    label?: string;
    showValue?: boolean;
    indeterminate?: boolean;
    variant?: ProgressVariant;
    size?: ProgressSize;
    fx?: PixelFxEffectId | "auto" | false;
    fxPalette?: EmpirePaletteId;
    fxTrigger?: "hover" | "always";
}
export declare function Progress({ value, max, label, showValue, indeterminate, variant, size, fx, fxPalette, fxTrigger, className, onMouseEnter, onMouseLeave, ...props }: ProgressProps): import("react").JSX.Element;
