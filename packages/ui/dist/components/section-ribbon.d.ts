import { type HTMLAttributes, type ReactNode } from "react";
import { type EmpirePaletteId, type PixelFxEffectId } from "../pixelfx-registry.js";
export interface SectionRibbonProps extends HTMLAttributes<HTMLDivElement> {
    title: string;
    number?: string;
    accent?: "magenta" | "cyan" | "yellow";
    surface?: "paper" | "ink";
    frame?: "line" | "torn" | "scuffed" | "grunge";
    size?: "sm" | "md" | "lg";
    treatment?: "display" | "brush";
    headingLevel?: 2 | 3 | 4 | 5;
    action?: ReactNode;
    fx?: PixelFxEffectId | "auto" | false;
    fxPalette?: EmpirePaletteId;
    fxTrigger?: "hover" | "always";
}
export declare function SectionRibbon({ title, number, accent, surface, frame, size, treatment, headingLevel, action, fx, fxPalette, fxTrigger, className, onMouseEnter, onMouseLeave, ...props }: SectionRibbonProps): import("react").JSX.Element;
