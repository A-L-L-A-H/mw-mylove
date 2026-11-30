import { type SVGProps } from 'react';
export type ShieldCrestIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ShieldCrestIcon: import("react").ForwardRefExoticComponent<Omit<ShieldCrestIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ShieldCrestIcon };
