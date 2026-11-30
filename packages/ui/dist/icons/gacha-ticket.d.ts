import { type SVGProps } from 'react';
export type GachaTicketIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const GachaTicketIcon: import("react").ForwardRefExoticComponent<Omit<GachaTicketIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { GachaTicketIcon };
