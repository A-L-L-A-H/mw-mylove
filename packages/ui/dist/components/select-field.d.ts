import { type SelectHTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
    fx?: PixelFxProp;
}
export declare const SelectField: import("react").ForwardRefExoticComponent<SelectFieldProps & import("react").RefAttributes<HTMLSelectElement>>;
