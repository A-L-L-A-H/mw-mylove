import { type SVGProps } from 'react';
export type SortIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SortIcon: import("react").ForwardRefExoticComponent<Omit<SortIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SortIcon };
