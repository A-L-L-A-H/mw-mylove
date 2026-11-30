import { type SVGProps } from 'react';
export type HeartHpIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const HeartHpIcon: import("react").ForwardRefExoticComponent<Omit<HeartHpIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { HeartHpIcon };
