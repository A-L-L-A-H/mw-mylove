import { type SVGProps } from 'react';
export type ColumnsIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ColumnsIcon: import("react").ForwardRefExoticComponent<Omit<ColumnsIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ColumnsIcon };
