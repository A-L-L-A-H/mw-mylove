import { Dialog as RadixDialog } from "radix-ui";
import { type ComponentProps, type HTMLAttributes } from "react";
import { type EmpirePaletteId, type PixelFxEffectId } from "../pixelfx-registry.js";
export declare const Dialog: import("react").FC<RadixDialog.DialogProps>;
export declare const DialogTrigger: import("react").ForwardRefExoticComponent<RadixDialog.DialogTriggerProps & import("react").RefAttributes<HTMLButtonElement>>;
export declare const DialogClose: import("react").ForwardRefExoticComponent<RadixDialog.DialogCloseProps & import("react").RefAttributes<HTMLButtonElement>>;
export interface DialogContentProps extends ComponentProps<typeof RadixDialog.Content> {
    jagged?: boolean;
    fx?: PixelFxEffectId | "auto" | false;
    fxPalette?: EmpirePaletteId;
    side?: "left" | "right" | "top" | "bottom";
    showCloseButton?: boolean;
}
export declare function DialogContent({ jagged, fx, fxPalette, className, children, ...props }: DialogContentProps): import("react").JSX.Element;
export declare function DialogHeader({ style, ...props }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
export declare function DialogFooter({ style, showCloseButton: _showCloseButton, ...props }: HTMLAttributes<HTMLDivElement> & {
    showCloseButton?: boolean;
}): import("react").JSX.Element;
export declare function DialogTitle({ style, ...props }: ComponentProps<typeof RadixDialog.Title>): import("react").JSX.Element;
export declare function DialogDescription({ style, ...props }: ComponentProps<typeof RadixDialog.Description>): import("react").JSX.Element;
