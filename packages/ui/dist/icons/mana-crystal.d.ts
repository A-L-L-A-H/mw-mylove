import { type SVGProps } from 'react';
export type ManaCrystalIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ManaCrystalIcon: import("react").ForwardRefExoticComponent<Omit<ManaCrystalIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ManaCrystalIcon };
