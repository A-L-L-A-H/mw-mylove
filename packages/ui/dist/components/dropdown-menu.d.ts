import { DropdownMenu as RadixDropdown } from "radix-ui";
import type { ComponentProps } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export declare const DropdownMenu: import("react").FC<RadixDropdown.DropdownMenuProps>;
export declare const DropdownMenuTrigger: import("react").ForwardRefExoticComponent<RadixDropdown.DropdownMenuTriggerProps & import("react").RefAttributes<HTMLButtonElement>>;
export declare function DropdownMenuContent({ className, sideOffset, fx, children, ...props }: ComponentProps<typeof RadixDropdown.Content> & {
    fx?: PixelFxProp;
}): import("react").JSX.Element;
export declare function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof RadixDropdown.Label>): import("react").JSX.Element;
export declare function DropdownMenuItem({ className, variant, ...props }: ComponentProps<typeof RadixDropdown.Item> & {
    variant?: "default" | "destructive";
}): import("react").JSX.Element;
export declare function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof RadixDropdown.Separator>): import("react").JSX.Element;
