import { type SVGProps } from 'react';
export type SortAscendingIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SortAscendingIcon: import("react").ForwardRefExoticComponent<Omit<SortAscendingIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SortAscendingIcon };
