import type { HTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
    label?: string;
    fx?: PixelFxProp;
}
export declare function Skeleton({ label, fx, className, ...props }: SkeletonProps): import("react").JSX.Element;
