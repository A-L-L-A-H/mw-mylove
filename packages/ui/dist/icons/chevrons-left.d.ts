import { type SVGProps } from 'react';
export type ChevronsLeftIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ChevronsLeftIcon: import("react").ForwardRefExoticComponent<Omit<ChevronsLeftIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ChevronsLeftIcon };
