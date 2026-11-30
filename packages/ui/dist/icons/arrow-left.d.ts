import { type SVGProps } from 'react';
export type ArrowLeftIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ArrowLeftIcon: import("react").ForwardRefExoticComponent<Omit<ArrowLeftIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ArrowLeftIcon };
