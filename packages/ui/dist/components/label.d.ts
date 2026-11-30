import type { LabelHTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
    fx?: PixelFxProp;
}
export declare function Label({ className, fx, ...props }: LabelProps): import("react").JSX.Element;
