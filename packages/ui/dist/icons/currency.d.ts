import { type SVGProps } from 'react';
export type CurrencyIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CurrencyIcon: import("react").ForwardRefExoticComponent<Omit<CurrencyIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CurrencyIcon };
