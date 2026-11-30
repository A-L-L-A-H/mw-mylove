import { type SVGProps } from 'react';
export type FilterIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const FilterIcon: import("react").ForwardRefExoticComponent<Omit<FilterIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { FilterIcon };
