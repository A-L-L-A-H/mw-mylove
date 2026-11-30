import type { ComponentPropsWithoutRef, HTMLAttributes, ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type DecorativeMotifKind = "underline" | "cross-out" | "orbit" | "globe-grid" | "moon-phases" | "eye-target";
export type DoodleKind = "star" | "bolt" | "smiley" | "arrow" | "crown" | "sparkle";
export declare function AccentMarker({ children, className, ...rest }: HTMLAttributes<HTMLSpanElement>): import("react").JSX.Element;
export declare function AnimeActionLines({ direction, density, seed, className, ...rest }: ComponentPropsWithoutRef<"svg"> & {
    direction?: "diagonal" | "horizontal" | "radial";
    density?: "light" | "dense";
    seed?: number;
    count?: number;
    origin?: number[];
    inner?: number;
}): import("react").JSX.Element;
export declare function Doodle({ kind, className, }: {
    kind: DoodleKind;
    className?: string;
}): import("react").JSX.Element;
export declare function DecorativeMotif({ kind, className, }: {
    kind: DecorativeMotifKind;
    className?: string;
}): import("react").JSX.Element;
export declare function AnimeImpactBurst({ variant, liveFx, fx, className, }: {
    variant?: "impact" | "slash";
    liveFx?: boolean;
    fx?: PixelFxProp;
    className?: string;
}): import("react").JSX.Element;
export declare function GrungeStamp({ tone, tilt, children, className, }: {
    tone?: "magenta" | "yellow" | "cyan" | "ink";
    tilt?: "left" | "right" | "none";
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export declare function ZineSticker({ tone, tilt, children, className, }: {
    tone?: "yellow" | "magenta" | "cyan" | "paper";
    tilt?: "left" | "right" | "none";
    children: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export declare function GrungeDivider({ label, tone, className, }: {
    label?: string;
    tone?: "magenta" | "cyan" | "yellow" | "ink";
    className?: string;
}): import("react").JSX.Element;
export declare function GrungeCanvas({ intensity, surface, scratches, children, className, }: {
    intensity?: "light" | "medium" | "heavy";
    surface?: "paper" | "ink" | "default";
    scratches?: boolean;
    children?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export declare function MangaPanel({ surface, accent, actionLines, badge, fx, children, className, }: {
    surface?: "ink" | "paper" | "default";
    accent?: "magenta" | "cyan" | "yellow";
    actionLines?: boolean;
    badge?: ReactNode;
    fx?: PixelFxProp;
    children?: ReactNode;
    className?: string;
}): import("react").JSX.Element;
export declare function LiveIndicator({ active, label, variant, className, }: {
    active?: boolean;
    label?: string;
    variant?: "default" | "on-air";
    className?: string;
}): import("react").JSX.Element;
export declare function SpeedLines({ count, className, }: {
    count?: number;
    className?: string;
    origin?: number[];
    inner?: number;
}): import("react").JSX.Element;
export declare function InkUnderline({ className }: {
    className?: string;
}): import("react").JSX.Element;
export declare function SignalOrbit({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
export { SpeechBubble, type SpeechBubbleProps } from "./speech-bubble.js";
export declare function LoadingProgress({ label, className, }: {
    label?: string;
    className?: string;
}): import("react").JSX.Element;
export declare function LoadingSpinner({ className }: {
    className?: string;
}): import("react").JSX.Element;
