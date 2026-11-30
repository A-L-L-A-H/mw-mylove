import { type SVGProps } from 'react';
export type CriticalStarIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CriticalStarIcon: import("react").ForwardRefExoticComponent<Omit<CriticalStarIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CriticalStarIcon };
