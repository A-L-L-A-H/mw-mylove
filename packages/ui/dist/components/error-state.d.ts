import type { ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type ErrorStateProps = {
    code?: string;
    title: string;
    description?: string;
    headingLevel?: 1 | 2 | 3 | 4;
    basePath?: string;
    onRetry?: () => void;
    retryLabel?: string;
    primaryAction?: ReactNode;
    fx?: PixelFxProp;
    className?: string;
    role?: string;
    "aria-label"?: string;
    stateSlug?: string;
    retrying?: boolean;
};
export declare function ErrorState({ code, title, description, headingLevel, basePath, onRetry, retryLabel, primaryAction, fx, className, role, "aria-label": ariaLabel, stateSlug, retrying, }: ErrorStateProps): import("react").JSX.Element;
