import { type SVGProps } from 'react';
export type ShurikenIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ShurikenIcon: import("react").ForwardRefExoticComponent<Omit<ShurikenIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ShurikenIcon };
