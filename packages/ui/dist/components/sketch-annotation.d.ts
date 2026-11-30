import type { ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type SketchAnnotationMark = "underline" | "bracket" | "circle";
export type SketchAnnotationTone = "yellow" | "magenta" | "cyan" | "violet";
export type SketchAnnotationProps = {
    mark?: SketchAnnotationMark;
    tone?: SketchAnnotationTone;
    note?: string;
    fx?: PixelFxProp;
    children: ReactNode;
    className?: string;
};
export declare function SketchAnnotation({ mark, tone, note, fx, children, className, }: SketchAnnotationProps): import("react").JSX.Element;
