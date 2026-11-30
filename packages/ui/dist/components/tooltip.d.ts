import { Tooltip as RadixTooltip } from "radix-ui";
import type { ComponentProps } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export declare const TooltipProvider: import("react").FC<RadixTooltip.TooltipProviderProps>;
export declare const Tooltip: import("react").FC<RadixTooltip.TooltipProps>;
export declare const TooltipTrigger: import("react").ForwardRefExoticComponent<RadixTooltip.TooltipTriggerProps & import("react").RefAttributes<HTMLButtonElement>>;
export declare function TooltipContent({ className, sideOffset, fx, children, ...props }: ComponentProps<typeof RadixTooltip.Content> & {
    fx?: PixelFxProp;
}): import("react").JSX.Element;
