import { Dialog as RadixDialog } from "radix-ui";
import type { ComponentProps, HTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export declare const Sheet: import("react").FC<RadixDialog.DialogProps>;
export declare const SheetTrigger: import("react").ForwardRefExoticComponent<RadixDialog.DialogTriggerProps & import("react").RefAttributes<HTMLButtonElement>>;
export declare const SheetClose: import("react").ForwardRefExoticComponent<RadixDialog.DialogCloseProps & import("react").RefAttributes<HTMLButtonElement>>;
export declare function SheetContent({ className, children, side: _side, fx, ...props }: ComponentProps<typeof RadixDialog.Content> & {
    fx?: PixelFxProp;
    side?: "left" | "right" | "top" | "bottom";
}): import("react").JSX.Element;
export declare function SheetHeader({ style, ...props }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
export declare function SheetFooter({ style, ...props }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
export declare function SheetTitle({ style, ...props }: ComponentProps<typeof RadixDialog.Title>): import("react").JSX.Element;
export declare function SheetDescription({ style, ...props }: ComponentProps<typeof RadixDialog.Description>): import("react").JSX.Element;
