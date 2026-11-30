import { type InputHTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    fx?: PixelFxProp;
}
export declare const Input: import("react").ForwardRefExoticComponent<InputProps & import("react").RefAttributes<HTMLInputElement>>;
