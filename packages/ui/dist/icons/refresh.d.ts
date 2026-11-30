import { type SVGProps } from 'react';
export type RefreshIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const RefreshIcon: import("react").ForwardRefExoticComponent<Omit<RefreshIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { RefreshIcon };
