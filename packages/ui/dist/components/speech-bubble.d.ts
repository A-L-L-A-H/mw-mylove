import { type ReactNode } from "react";
export type SpeechBubbleProps = {
    speaker?: string;
    tail?: "left" | "right" | "bottom";
    variant?: "default" | "shout" | "speech" | "whisper" | "thought";
    children: ReactNode;
    fx?: boolean | "auto";
    className?: string;
    role?: string;
    "aria-live"?: "off" | "polite" | "assertive";
};
export declare function SpeechBubble({ speaker, tail, variant, children, fx, className, }: SpeechBubbleProps): import("react").JSX.Element;
export type StickerBadgeProps = {
    tone?: "yellow" | "magenta" | "cyan" | "paper";
    tilt?: "left" | "right" | "none";
    children: ReactNode;
    fx?: boolean | "auto";
    className?: string;
    role?: string;
    "aria-live"?: "off" | "polite" | "assertive";
};
export declare function StickerBadge({ tone, tilt, children, fx, className, }: StickerBadgeProps): import("react").JSX.Element;
