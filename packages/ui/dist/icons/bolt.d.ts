import { type SVGProps } from 'react';
export type BoltIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const BoltIcon: import("react").ForwardRefExoticComponent<Omit<BoltIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { BoltIcon };
