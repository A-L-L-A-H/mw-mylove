import { type SVGProps } from 'react';
export type WarningIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const WarningIcon: import("react").ForwardRefExoticComponent<Omit<WarningIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { WarningIcon };
