import { type SVGProps } from 'react';
export type UserIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const UserIcon: import("react").ForwardRefExoticComponent<Omit<UserIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { UserIcon };
