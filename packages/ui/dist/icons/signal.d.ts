import { type SVGProps } from 'react';
export type SignalIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SignalIcon: import("react").ForwardRefExoticComponent<Omit<SignalIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SignalIcon };
