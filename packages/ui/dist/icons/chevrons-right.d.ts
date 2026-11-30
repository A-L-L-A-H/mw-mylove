import { type SVGProps } from 'react';
export type ChevronsRightIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ChevronsRightIcon: import("react").ForwardRefExoticComponent<Omit<ChevronsRightIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ChevronsRightIcon };
