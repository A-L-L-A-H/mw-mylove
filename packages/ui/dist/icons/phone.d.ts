import { type SVGProps } from 'react';
export type PhoneIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const PhoneIcon: import("react").ForwardRefExoticComponent<Omit<PhoneIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { PhoneIcon };
