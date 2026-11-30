import type { HTMLAttributes, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type TableDensity = "comfortable" | "compact";
export type TableProps = TableHTMLAttributes<HTMLTableElement> & {
    density?: TableDensity;
    scrollLabel?: string;
    fx?: PixelFxProp;
};
export declare function Table({ density, scrollLabel, fx, className, children, ...rest }: TableProps): import("react").JSX.Element;
export declare function TableHead({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>): import("react").JSX.Element;
export declare function TableBody({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>): import("react").JSX.Element;
export declare function TableRow({ className, ...rest }: HTMLAttributes<HTMLTableRowElement>): import("react").JSX.Element;
export declare function TableHeader({ className, ...rest }: ThHTMLAttributes<HTMLTableCellElement>): import("react").JSX.Element;
export declare function TableCell({ className, ...rest }: TdHTMLAttributes<HTMLTableCellElement>): import("react").JSX.Element;
export declare function TableCaption({ className, ...rest }: HTMLAttributes<HTMLTableCaptionElement>): import("react").JSX.Element;
