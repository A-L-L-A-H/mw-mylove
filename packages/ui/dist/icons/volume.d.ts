import { type SVGProps } from 'react';
export type VolumeIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const VolumeIcon: import("react").ForwardRefExoticComponent<Omit<VolumeIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { VolumeIcon };
