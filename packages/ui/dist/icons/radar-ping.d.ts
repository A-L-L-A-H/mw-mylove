import { type SVGProps } from 'react';
export type RadarPingIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const RadarPingIcon: import("react").ForwardRefExoticComponent<Omit<RadarPingIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { RadarPingIcon };
