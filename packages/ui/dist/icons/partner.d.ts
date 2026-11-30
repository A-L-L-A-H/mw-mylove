import { type SVGProps } from 'react';
export type PartnerIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const PartnerIcon: import("react").ForwardRefExoticComponent<Omit<PartnerIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { PartnerIcon };
