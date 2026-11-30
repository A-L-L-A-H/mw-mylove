import { type SVGProps } from 'react';
export type SunIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SunIcon: import("react").ForwardRefExoticComponent<Omit<SunIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SunIcon };
