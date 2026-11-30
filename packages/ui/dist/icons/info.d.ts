import { type SVGProps } from 'react';
export type InfoIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const InfoIcon: import("react").ForwardRefExoticComponent<Omit<InfoIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { InfoIcon };
