import type { HTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
    name: string;
    src?: string;
    size?: "sm" | "md" | "lg";
    fx?: PixelFxProp;
}
export declare function Avatar({ name, src, size, fx, className, onMouseEnter, onMouseLeave, ...props }: AvatarProps): import("react").JSX.Element;
