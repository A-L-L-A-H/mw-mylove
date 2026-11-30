import { type SVGProps } from 'react';
export type ImpactSlashIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ImpactSlashIcon: import("react").ForwardRefExoticComponent<Omit<ImpactSlashIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ImpactSlashIcon };
