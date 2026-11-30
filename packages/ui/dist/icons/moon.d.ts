import { type SVGProps } from 'react';
export type MoonIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const MoonIcon: import("react").ForwardRefExoticComponent<Omit<MoonIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { MoonIcon };
