import { type ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface FieldProps {
    htmlFor: string;
    label: string;
    description?: string;
    error?: string;
    required?: boolean;
    fx?: PixelFxProp;
    className?: string;
    children: ReactNode;
}
export declare function Field({ htmlFor, label, description, error, required, fx, className, children, }: FieldProps): import("react").JSX.Element;
