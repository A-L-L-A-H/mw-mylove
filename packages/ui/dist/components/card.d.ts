import { type HTMLAttributes } from "react";
import { type EmpirePaletteId, type PixelFxEffectId, type PixelFxProp } from "../pixelfx-registry.js";
export type CardVariant = "default" | "elevated" | "muted" | "interactive";
export type CardPadding = "none" | "sm" | "md" | "lg";
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
    variant?: CardVariant;
    padding?: CardPadding;
    jagged?: boolean;
    jaggedColor?: string;
    fx?: PixelFxProp;
    fxAura?: PixelFxEffectId | "auto" | false;
    fxPalette?: EmpirePaletteId;
    fxTrigger?: "always" | "hover";
}
export declare function Card({ variant, padding, jagged, jaggedColor, fx, fxAura, fxPalette, fxTrigger, className, children, onMouseEnter, onMouseLeave, onFocus, onBlur, ...props }: CardProps): import("react").JSX.Element;
export declare function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
export declare function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>): import("react").JSX.Element;
export declare function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>): import("react").JSX.Element;
export declare function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
export declare function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
