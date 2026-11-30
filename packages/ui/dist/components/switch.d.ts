import { type EmpirePaletteId, type PixelFxEffectId } from "../pixelfx-registry.js";
export interface SwitchProps {
    id?: string;
    checked?: boolean;
    defaultChecked?: boolean;
    disabled?: boolean;
    size?: "sm" | "default";
    fx?: PixelFxEffectId | "auto" | false;
    fxPalette?: EmpirePaletteId;
    onCheckedChange?: (checked: boolean) => void;
    "aria-label"?: string;
    "aria-labelledby"?: string;
    className?: string;
}
export declare function Switch({ size, fx, fxPalette, onCheckedChange, className, ...props }: SwitchProps): import("react").JSX.Element;
