import { type ReactNode } from "react";
export type ComicPanelProps = {
    panelNumber?: string;
    kicker?: string;
    title?: string;
    surface?: "paper" | "ink" | "default";
    frame?: string;
    accent?: "magenta" | "cyan" | "yellow";
    halftone?: boolean;
    actions?: ReactNode;
    children?: ReactNode;
    fx?: boolean | "auto";
    className?: string;
};
export declare function ComicPanel({ panelNumber, kicker, title, surface, accent, actions, children, fx, className, }: ComicPanelProps): import("react").JSX.Element;
export declare const MangaFrame: typeof ComicPanel;
export type MangaFrameProps = ComicPanelProps;
