import { type SVGProps } from 'react';
export type CheckIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CheckIcon: import("react").ForwardRefExoticComponent<Omit<CheckIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CheckIcon };
