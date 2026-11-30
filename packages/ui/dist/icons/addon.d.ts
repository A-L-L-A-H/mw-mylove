import { type SVGProps } from 'react';
export type AddonIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const AddonIcon: import("react").ForwardRefExoticComponent<Omit<AddonIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { AddonIcon };
