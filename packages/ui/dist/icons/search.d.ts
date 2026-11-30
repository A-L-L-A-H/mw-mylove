import { type SVGProps } from 'react';
export type SearchIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SearchIcon: import("react").ForwardRefExoticComponent<Omit<SearchIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SearchIcon };
