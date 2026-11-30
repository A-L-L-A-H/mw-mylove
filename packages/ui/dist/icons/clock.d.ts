import { type SVGProps } from 'react';
export type ClockIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ClockIcon: import("react").ForwardRefExoticComponent<Omit<ClockIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ClockIcon };
