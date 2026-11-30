import { type ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type SfxCue = "success" | "alert" | "signal" | "click";
export type SfxName = SfxCue;
interface SoundContextValue {
    enabled: boolean;
    setEnabled: (next: boolean) => void;
    toggle: () => void;
    play: (cue: SfxCue) => void;
}
export declare function SoundProvider({ defaultEnabled, children, }: {
    defaultEnabled?: boolean;
    children: ReactNode;
}): import("react").JSX.Element;
export declare function useSfx(): SoundContextValue;
export declare function SoundToggle({ fx }?: {
    fx?: PixelFxProp;
}): import("react").JSX.Element;
export {};
