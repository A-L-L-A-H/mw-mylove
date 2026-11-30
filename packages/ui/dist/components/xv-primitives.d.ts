import { type ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type XvBadgeTone = "yellow" | "magenta" | "cyan" | "ok" | "err" | "cream" | "neutral";
export type XvToastTone = "ok" | "err" | "info";
export declare function MonoBadge({ children, tone, className, }: {
    children: ReactNode;
    tone?: XvBadgeTone;
    className?: string;
}): import("react").JSX.Element;
export declare function ComicSticker({ children, tone, tilt, className, }: {
    children: ReactNode;
    tone?: XvBadgeTone;
    tilt?: string;
    className?: string;
}): import("react").JSX.Element;
export interface StatTileProps {
    label: string;
    value: string | number;
    sublabel?: string;
    icon: ReactNode;
    tone?: XvBadgeTone;
    className?: string;
}
export declare function StatTile({ label, value, sublabel, icon, tone, className, }: StatTileProps): import("react").JSX.Element;
export interface StageHeroBannerProps {
    sceneCode: string;
    sticker: string;
    title: string;
    subtitle: string;
    tone?: XvBadgeTone;
    actions?: ReactNode;
    className?: string;
    fx?: PixelFxProp;
}
export declare function StageHeroBanner({ sceneCode, sticker, title, subtitle, tone, actions, className, fx, }: StageHeroBannerProps): import("react").JSX.Element;
export interface SectionCardProps {
    title: string;
    subtitle?: string;
    icon?: ReactNode;
    sticker?: string;
    stickerTone?: XvBadgeTone;
    accent?: XvBadgeTone;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
}
export declare function SectionCard({ title, subtitle, icon, sticker, stickerTone, accent, actions, children, className, }: SectionCardProps): import("react").JSX.Element;
export declare function CopyableSnippet({ label, value, tone, className, }: {
    label: string;
    value: string;
    tone?: XvBadgeTone;
    className?: string;
}): import("react").JSX.Element;
export interface ToastNotice {
    id: number;
    tone: XvToastTone;
    message: string;
}
export declare function ToastStack({ notices, onDismiss, className, }: {
    notices: ToastNotice[];
    onDismiss: (id: number) => void;
    className?: string;
}): import("react").JSX.Element | null;
