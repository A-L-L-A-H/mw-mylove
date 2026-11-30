import { type SVGProps } from 'react';
export type MailIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const MailIcon: import("react").ForwardRefExoticComponent<Omit<MailIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { MailIcon };
