import { type SVGProps } from 'react';
export type ArrowRightIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ArrowRightIcon: import("react").ForwardRefExoticComponent<Omit<ArrowRightIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ArrowRightIcon };
