import { type ButtonSize, type ButtonVariant } from "./button.js";
import type { SkinDensity, ThemeMode } from "../themes/types.js";
import type { PixelFxProp } from "../pixelfx-registry.js";
export interface AppearanceToggleItem {
    readonly id: string;
    readonly label: string;
    readonly checked: boolean;
    readonly onChange: (checked: boolean) => void;
}
export interface AppearanceMenuProps {
    readonly mode?: ThemeMode;
    readonly onModeChange?: (mode: ThemeMode) => void;
    readonly density?: SkinDensity;
    readonly onDensityChange?: (density: SkinDensity) => void;
    readonly toggles?: readonly AppearanceToggleItem[];
    readonly buttonSize?: ButtonSize;
    readonly buttonVariant?: ButtonVariant;
    readonly align?: "start" | "center" | "end";
    readonly ariaLabel?: string;
    readonly fx?: PixelFxProp;
}
export declare function AppearanceMenu({ mode: controlledMode, onModeChange, density: controlledDensity, onDensityChange, toggles, buttonSize, buttonVariant, align, ariaLabel, fx, }: AppearanceMenuProps): import("react").JSX.Element;
