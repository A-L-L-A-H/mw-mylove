import { type ReactNode } from "react";
export type EmptyStateProps = {
    title: string;
    description?: string;
    icon?: ReactNode;
    action?: ReactNode;
    fx?: boolean | "auto";
    className?: string;
    role?: string;
    illustration?: string;
    headingLevel?: 1 | 2 | 3 | 4;
};
export declare function EmptyState({ title, description, icon, action, fx, className, }: EmptyStateProps): import("react").JSX.Element;
