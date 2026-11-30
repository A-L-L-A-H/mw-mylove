import type { HTMLAttributes } from "react";
import React from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type SmartActionItem = {
    id: string;
    label: string;
    count?: number;
    primary?: boolean;
    disabled?: boolean;
    onClick: () => void;
    icon?: React.ReactNode;
    variant?: "default" | "primary" | "outline" | "ghost" | "magenta" | "cyan" | "destructive";
    ariaLabel?: string;
};
export type SmartButtonBoxProps = HTMLAttributes<HTMLDivElement> & {
    primaryActions: readonly SmartActionItem[];
    secondaryActions?: readonly SmartActionItem[];
    fx?: PixelFxProp;
};
export declare function SmartButtonBox({ primaryActions, secondaryActions, fx, className, ...rest }: SmartButtonBoxProps): React.JSX.Element;
