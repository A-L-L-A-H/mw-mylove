import { type SVGProps } from 'react';
export type UsersIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const UsersIcon: import("react").ForwardRefExoticComponent<Omit<UsersIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { UsersIcon };
