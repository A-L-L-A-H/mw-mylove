import type { ReactNode } from "react";
import type { PixelFxProp } from "../pixelfx-registry.js";
export type FilterFacet = {
    id: string;
    label: string;
    value: string;
};
export type FilterFacetBarProps = {
    facets: readonly FilterFacet[];
    onFacetRemove?: (id: string) => void;
    fx?: PixelFxProp;
    children?: ReactNode;
    className?: string;
};
export declare function FilterFacetBar({ facets, onFacetRemove, fx, children, className, }: FilterFacetBarProps): import("react").JSX.Element;
