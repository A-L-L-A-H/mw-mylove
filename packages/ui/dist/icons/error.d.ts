import { type SVGProps } from 'react';
export type ErrorIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ErrorIcon: import("react").ForwardRefExoticComponent<Omit<ErrorIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ErrorIcon };
