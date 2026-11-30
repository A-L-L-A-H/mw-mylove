import { type SVGProps } from 'react';
export type SignalOffIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SignalOffIcon: import("react").ForwardRefExoticComponent<Omit<SignalOffIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SignalOffIcon };
