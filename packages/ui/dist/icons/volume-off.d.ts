import { type SVGProps } from 'react';
export type VolumeOffIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const VolumeOffIcon: import("react").ForwardRefExoticComponent<Omit<VolumeOffIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { VolumeOffIcon };
