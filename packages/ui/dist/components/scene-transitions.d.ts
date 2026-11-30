import { type CSSProperties, type ReactNode } from "react";
import { type ComicTransitionVariantKey, type EmpirePaletteId } from "../pixelfx-registry.js";
export type ComicTransitionVariant = ComicTransitionVariantKey;
export type ComicSceneTransitionProps = {
    variant: ComicTransitionVariant;
    active: boolean;
    durationMs?: number;
    paletteId?: EmpirePaletteId;
    reducedMotion?: boolean;
    onComplete?: () => void;
    style?: CSSProperties;
    className?: string;
    children?: ReactNode;
};
export declare function ComicSceneTransition({ variant, active, durationMs, paletteId, reducedMotion, onComplete, style, className, children, }: ComicSceneTransitionProps): import("react").JSX.Element;
