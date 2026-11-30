import { type SVGProps } from 'react';
export type SecurityIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SecurityIcon: import("react").ForwardRefExoticComponent<Omit<SecurityIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SecurityIcon };
