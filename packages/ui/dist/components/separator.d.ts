import type { HTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
    orientation?: "horizontal" | "vertical";
    variant?: "solid" | "dashed";
    label?: string;
    fx?: PixelFxProp;
}
export declare function Separator({ orientation, variant, label, fx, className, ...props }: SeparatorProps): import("react").JSX.Element;
