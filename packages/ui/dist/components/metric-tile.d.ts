import { type HTMLAttributes, type ReactNode } from "react";
export interface MetricTileProps extends HTMLAttributes<HTMLDivElement> {
    label: string;
    value?: string | number;
    detail?: string;
    accent?: "magenta" | "cyan" | "yellow" | "violet" | "green" | "default";
    surface?: "paper" | "ink";
    frame?: "line" | "torn";
    icon?: ReactNode;
    fx?: boolean | "auto";
    error?: string;
    size?: "default" | "compact" | "hero";
    interactive?: boolean;
}
export declare function MetricTile({ label, value, detail, accent, surface, frame, icon, fx, size, className, style, onMouseEnter, onMouseLeave, ...props }: MetricTileProps): import("react").JSX.Element;
