import { type SVGProps } from 'react';
export type GlobeIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const GlobeIcon: import("react").ForwardRefExoticComponent<Omit<GlobeIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { GlobeIcon };
