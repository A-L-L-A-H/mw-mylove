import { type HTMLAttributes } from "react";
import { type EmpirePaletteId, type PixelFxEffectId } from "../pixelfx-registry.js";
export type AlertVariant = "default" | "info" | "success" | "warning" | "destructive";
export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
    variant?: AlertVariant;
    jagged?: boolean;
    fx?: PixelFxEffectId | "auto" | false;
    fxPalette?: EmpirePaletteId;
    fxTrigger?: "hover" | "always";
    onDismiss?: () => void;
}
export declare function Alert({ variant, jagged, fx, fxPalette, fxTrigger, onDismiss, className, children, onMouseEnter, onMouseLeave, ...props }: AlertProps): import("react").JSX.Element;
export declare function AlertTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>): import("react").JSX.Element;
export declare function AlertDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>): import("react").JSX.Element;
