import { type SVGProps } from 'react';
export type CreditCardIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CreditCardIcon: import("react").ForwardRefExoticComponent<Omit<CreditCardIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CreditCardIcon };
