import { type SVGProps } from 'react';
export type DpadIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const DpadIcon: import("react").ForwardRefExoticComponent<Omit<DpadIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { DpadIcon };
