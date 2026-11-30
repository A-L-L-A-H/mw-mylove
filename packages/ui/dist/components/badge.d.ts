import { type HTMLAttributes } from "react";
import { type EmpirePaletteId, type PixelFxEffectId } from "../pixelfx-registry.js";
export type BadgeVariant = "default" | "primary" | "magenta" | "cyan" | "success" | "warning" | "destructive";
export type BadgeSize = "sm" | "md";
export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    size?: BadgeSize;
    fx?: PixelFxEffectId | "auto" | false;
    fxPalette?: EmpirePaletteId;
    fxTrigger?: "hover" | "always";
}
export declare function Badge({ variant, size, fx, fxPalette, fxTrigger, className, children, onMouseEnter, onMouseLeave, ...props }: BadgeProps): import("react").JSX.Element;
