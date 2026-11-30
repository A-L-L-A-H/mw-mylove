import { type SVGProps } from 'react';
export type MapPinIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const MapPinIcon: import("react").ForwardRefExoticComponent<Omit<MapPinIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { MapPinIcon };
