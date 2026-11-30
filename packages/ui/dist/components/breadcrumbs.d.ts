import type { HTMLAttributes } from "react";
import React from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type BreadcrumbItem = {
    label: string;
    href?: string;
    current?: boolean;
    renderLink?: (href: string, label: string) => React.ReactNode;
};
export declare function sanitizeUrl(url?: string): string | undefined;
export type BreadcrumbsProps = HTMLAttributes<HTMLElement> & {
    items: readonly BreadcrumbItem[];
    renderLink?: (item: BreadcrumbItem, index: number, className: string) => React.ReactNode;
    fx?: PixelFxProp;
};
export declare function Breadcrumbs({ items, fx, className, ...rest }: BreadcrumbsProps): React.JSX.Element;
