import { type SVGProps } from 'react';
export type ChevronRightIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ChevronRightIcon: import("react").ForwardRefExoticComponent<Omit<ChevronRightIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ChevronRightIcon };
