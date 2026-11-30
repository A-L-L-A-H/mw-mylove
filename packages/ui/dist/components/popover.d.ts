import { Popover as RadixPopover } from "radix-ui";
import type { ComponentProps, HTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export declare const Popover: import("react").FC<RadixPopover.PopoverProps>;
export declare const PopoverTrigger: import("react").ForwardRefExoticComponent<RadixPopover.PopoverTriggerProps & import("react").RefAttributes<HTMLButtonElement>>;
export declare function PopoverContent({ className, sideOffset, fx, children, ...props }: ComponentProps<typeof RadixPopover.Content> & {
    fx?: PixelFxProp;
}): import("react").JSX.Element;
export declare function PopoverHeader({ style, ...props }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
export declare function PopoverTitle({ style, ...props }: HTMLAttributes<HTMLHeadingElement>): import("react").JSX.Element;
export declare function PopoverDescription({ style, ...props }: HTMLAttributes<HTMLParagraphElement>): import("react").JSX.Element;
