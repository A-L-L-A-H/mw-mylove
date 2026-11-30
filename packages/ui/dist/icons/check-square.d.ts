import { type SVGProps } from 'react';
export type CheckSquareIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CheckSquareIcon: import("react").ForwardRefExoticComponent<Omit<CheckSquareIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CheckSquareIcon };
