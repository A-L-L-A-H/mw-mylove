import { type SVGProps } from 'react';
export type VisibilityOffIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const VisibilityOffIcon: import("react").ForwardRefExoticComponent<Omit<VisibilityOffIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { VisibilityOffIcon };
