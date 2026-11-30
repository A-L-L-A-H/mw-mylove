import { type SVGProps } from 'react';
export type HashIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const HashIcon: import("react").ForwardRefExoticComponent<Omit<HashIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { HashIcon };
