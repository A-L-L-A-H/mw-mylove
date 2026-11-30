import { type SVGProps } from 'react';
export type LogoutIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const LogoutIcon: import("react").ForwardRefExoticComponent<Omit<LogoutIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { LogoutIcon };
