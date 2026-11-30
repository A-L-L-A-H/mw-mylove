import type { HTMLAttributes, ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type ToolbarProps = HTMLAttributes<HTMLDivElement> & {
    filters?: ReactNode;
    actions?: ReactNode;
    fx?: PixelFxProp;
};
export declare function Toolbar({ filters, actions, fx, className, children, ...rest }: ToolbarProps): import("react").JSX.Element;
