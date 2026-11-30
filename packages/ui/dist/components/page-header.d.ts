import type { HTMLAttributes, ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type PageHeaderTreatment = "display" | "brush";
export type PageHeaderProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
    title: ReactNode;
    accentTitle?: ReactNode;
    accent?: "magenta" | "cyan" | "yellow" | "violet";
    description?: ReactNode;
    breadcrumbs?: ReactNode;
    actions?: ReactNode;
    treatment?: PageHeaderTreatment;
    headingLevel?: 1 | 2 | 3 | 4;
    fx?: PixelFxProp;
};
export declare function PageHeader({ title, accentTitle, accent, description, actions, treatment, headingLevel, fx, className, ...rest }: PageHeaderProps): import("react").JSX.Element;
