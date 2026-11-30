import { type SVGProps } from 'react';
export type CheckCircleIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CheckCircleIcon: import("react").ForwardRefExoticComponent<Omit<CheckCircleIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CheckCircleIcon };
