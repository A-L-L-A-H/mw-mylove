import { type SVGProps } from 'react';
export type MechaHelmIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const MechaHelmIcon: import("react").ForwardRefExoticComponent<Omit<MechaHelmIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { MechaHelmIcon };
