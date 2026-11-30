import { type ButtonHTMLAttributes } from "react";
import { type ButtonFxMode, type EmpirePaletteId, type PixelFxProp } from "../pixelfx-registry.js";
export type ButtonVariant = "default" | "magenta" | "destructive" | "outline" | "secondary" | "ghost" | "link";
export type ButtonSize = "xs" | "sm" | "default" | "lg" | "icon-xs" | "icon-sm" | "icon" | "icon-lg";
export type ButtonTreatment = "solid" | "brush" | "pixelfx";
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    treatment?: ButtonTreatment;
    fx?: PixelFxProp;
    fxMode?: ButtonFxMode;
    fxPalette?: EmpirePaletteId;
    jagged?: boolean;
    loading?: boolean;
    asChild?: boolean;
}
export declare const Button: import("react").ForwardRefExoticComponent<ButtonProps & import("react").RefAttributes<HTMLButtonElement>>;
