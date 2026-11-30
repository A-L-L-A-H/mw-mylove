import type { PixelFxProp } from "../pixelfx-registry.js";
export type DesktopExperienceMode = "workspace" | "developer" | "focus" | "compact";
export type ModePickerProps = {
    currentMode?: DesktopExperienceMode;
    onSelect: (mode: DesktopExperienceMode) => void;
    onDismiss?: () => void;
    fx?: PixelFxProp;
};
export declare function ModePicker({ currentMode, onSelect, onDismiss, fx, }: ModePickerProps): import("react").JSX.Element;
