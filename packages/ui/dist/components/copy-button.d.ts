import { type ButtonSize, type ButtonVariant } from "./button.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface CopyButtonProps {
    value: string;
    label?: string;
    copiedLabel?: string;
    size?: ButtonSize;
    variant?: ButtonVariant;
    fx?: PixelFxProp;
    className?: string;
}
export declare function CopyButton({ value, label, copiedLabel, size, variant, fx, className, }: CopyButtonProps): import("react").JSX.Element;
