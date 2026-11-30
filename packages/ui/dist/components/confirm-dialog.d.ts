import type { ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type ConfirmDialogProps = {
    open: boolean;
    onOpenChange?: (open: boolean) => void;
    title: ReactNode;
    description?: ReactNode;
    warningBanner?: ReactNode;
    consequence?: ReactNode;
    confirmLabel?: string;
    cancelLabel?: string;
    destructive?: boolean;
    busy?: boolean;
    error?: ReactNode;
    fx?: PixelFxProp;
    onConfirm: () => void;
    onCancel?: () => void;
};
export declare function ConfirmDialog({ open, onOpenChange, title, description, warningBanner, consequence, confirmLabel, cancelLabel, destructive, busy, error, fx, onConfirm, onCancel, }: ConfirmDialogProps): import("react").JSX.Element;
