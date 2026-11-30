import { type HTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export declare function Command({ className, defaultValue: _defaultValue, shouldFilter: _shouldFilter, fx, children, ...props }: HTMLAttributes<HTMLDivElement> & {
    defaultValue?: string;
    shouldFilter?: boolean;
    fx?: PixelFxProp;
}): import("react").JSX.Element;
export declare function CommandInput({ className, onChange, onValueChange, ...props }: InputHTMLAttributes<HTMLInputElement> & {
    onValueChange?: (value: string) => void;
}): import("react").JSX.Element;
export declare function CommandList({ className, children, ...props }: HTMLAttributes<HTMLDivElement>): import("react").JSX.Element;
export declare function CommandEmpty({ children }: {
    children?: ReactNode;
}): import("react").JSX.Element | null;
export declare function CommandGroup({ heading, children, }: {
    heading?: string;
    children?: ReactNode;
}): import("react").JSX.Element;
export declare function CommandItem({ onSelect, value: _value, className, children, ...props }: HTMLAttributes<HTMLButtonElement> & {
    onSelect?: () => void;
    value?: string;
}): import("react").JSX.Element | null;
export type CommandDialogProps = HTMLAttributes<HTMLDivElement> & {
    defaultValue?: string;
    shouldFilter?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    fx?: PixelFxProp;
};
export declare function CommandDialog({ open: _open, onOpenChange: _onOpenChange, ...props }: CommandDialogProps): import("react").JSX.Element;
