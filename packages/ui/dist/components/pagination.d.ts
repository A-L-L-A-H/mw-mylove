import type { PixelFxProp } from "../pixelfx-registry.js";
export type PaginationProps = {
    page: number;
    pageCount: number;
    onPageChange: (page: number) => void;
    fx?: PixelFxProp;
    className?: string;
};
export declare function Pagination({ page, pageCount, onPageChange, fx, className, }: PaginationProps): import("react").JSX.Element;
