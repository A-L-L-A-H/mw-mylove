import { type SVGProps } from 'react';
export type VisibilityIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const VisibilityIcon: import("react").ForwardRefExoticComponent<Omit<VisibilityIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { VisibilityIcon };
