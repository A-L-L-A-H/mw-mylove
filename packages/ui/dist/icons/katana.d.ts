import { type SVGProps } from 'react';
export type KatanaIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const KatanaIcon: import("react").ForwardRefExoticComponent<Omit<KatanaIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { KatanaIcon };
