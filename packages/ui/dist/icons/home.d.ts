import { type SVGProps } from 'react';
export type HomeIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const HomeIcon: import("react").ForwardRefExoticComponent<Omit<HomeIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { HomeIcon };
