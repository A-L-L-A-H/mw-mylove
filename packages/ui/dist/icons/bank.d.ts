import { type SVGProps } from 'react';
export type BankIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const BankIcon: import("react").ForwardRefExoticComponent<Omit<BankIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { BankIcon };
