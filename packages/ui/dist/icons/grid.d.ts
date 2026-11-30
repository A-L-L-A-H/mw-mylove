import { type SVGProps } from 'react';
export type GridIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const GridIcon: import("react").ForwardRefExoticComponent<Omit<GridIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { GridIcon };
