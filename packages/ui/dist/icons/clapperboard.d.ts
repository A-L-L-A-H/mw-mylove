import { type SVGProps } from 'react';
export type ClapperboardIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ClapperboardIcon: import("react").ForwardRefExoticComponent<Omit<ClapperboardIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ClapperboardIcon };
