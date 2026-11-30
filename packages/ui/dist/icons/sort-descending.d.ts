import { type SVGProps } from 'react';
export type SortDescendingIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SortDescendingIcon: import("react").ForwardRefExoticComponent<Omit<SortDescendingIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SortDescendingIcon };
