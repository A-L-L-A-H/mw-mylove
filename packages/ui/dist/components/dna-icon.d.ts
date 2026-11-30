import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type DnaIconTreatment = "wireframe" | "cel-ink" | "duotone" | "sticker";
export type DnaIconTone = "primary" | "magenta" | "cyan" | "violet" | "success" | "warning" | "error" | "neutral";
export type DnaIconSize = "sm" | "md" | "lg";
export type DnaIconMotion = "none" | "pop" | "tilt" | "pulse";
export type DnaIconProps = ComponentPropsWithoutRef<"span"> & {
    treatment?: DnaIconTreatment;
    tone?: DnaIconTone;
    size?: DnaIconSize;
    motion?: DnaIconMotion;
    label?: string;
    children: ReactNode;
    fx?: PixelFxProp;
};
export declare const DnaIcon: import("react").ForwardRefExoticComponent<Omit<import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLSpanElement>, HTMLSpanElement>, "ref"> & {
    treatment?: DnaIconTreatment;
    tone?: DnaIconTone;
    size?: DnaIconSize;
    motion?: DnaIconMotion;
    label?: string;
    children: ReactNode;
    fx?: PixelFxProp;
} & import("react").RefAttributes<HTMLSpanElement>>;
