import { type SVGProps } from 'react';
export type NotificationIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const NotificationIcon: import("react").ForwardRefExoticComponent<Omit<NotificationIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { NotificationIcon };
