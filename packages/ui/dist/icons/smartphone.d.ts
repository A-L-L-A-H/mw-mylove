import { type SVGProps } from 'react';
export type SmartphoneIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SmartphoneIcon: import("react").ForwardRefExoticComponent<Omit<SmartphoneIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SmartphoneIcon };
