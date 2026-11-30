import { type ComponentProps } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type StatusPillVariant = "live" | "reconnecting" | "offline" | "magpie" | "ready" | "absent" | "clean" | "dirty" | "online" | "offline-svc" | "green" | "magenta" | "cyan" | "yellow" | "violet";
export type StatusPillSize = "sm" | "md";
export type StatusPillProps = ComponentProps<"span"> & {
    variant: StatusPillVariant;
    size?: StatusPillSize;
    pulse?: boolean;
    fx?: PixelFxProp;
};
export declare const StatusPill: import("react").ForwardRefExoticComponent<Omit<StatusPillProps, "ref"> & import("react").RefAttributes<HTMLSpanElement>>;
