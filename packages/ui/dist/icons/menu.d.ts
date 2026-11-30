import { type SVGProps } from 'react';
export type MenuIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const MenuIcon: import("react").ForwardRefExoticComponent<Omit<MenuIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { MenuIcon };
