import { type TextareaHTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    fx?: PixelFxProp;
}
export declare const Textarea: import("react").ForwardRefExoticComponent<TextareaProps & import("react").RefAttributes<HTMLTextAreaElement>>;
