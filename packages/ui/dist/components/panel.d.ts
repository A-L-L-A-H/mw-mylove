import { type HTMLAttributes, type ReactNode } from "react";
import { type EmpirePaletteId, type PixelFxEffectId } from "../pixelfx-registry.js";
export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
    title?: ReactNode;
    description?: string;
    surface?: "default" | "paper" | "ink";
    frame?: "line" | "torn" | "scuffed" | "grunge";
    density?: "micro" | "compact" | "comfortable" | "spacious";
    headingLevel?: 2 | 3 | 4 | 5;
    actions?: ReactNode;
    jagged?: boolean;
    jaggedColor?: string;
    fxAura?: PixelFxEffectId | "auto" | false;
    fxPalette?: EmpirePaletteId;
    fxTrigger?: "always" | "hover";
    contentClassName?: string;
}
export declare function Panel({ title, description, surface, frame, density, headingLevel, actions, jagged, jaggedColor, fxAura, fxPalette, fxTrigger, className, children, onMouseEnter, onMouseLeave, ...props }: PanelProps): import("react").JSX.Element;
