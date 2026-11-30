import type { PixelFxProp } from "../pixelfx-registry.js";
export type StatusBarStepState = "done" | "active" | "disabled";
export type StatusBarStep = {
    id: string;
    label: string;
    state: StatusBarStepState;
    count?: number;
};
export type StatusBarProps = {
    steps: readonly StatusBarStep[];
    fx?: PixelFxProp;
    className?: string;
};
export declare function StatusBar({ steps, fx, className, }: StatusBarProps): import("react").JSX.Element;
