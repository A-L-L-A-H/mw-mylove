import { type SVGProps } from 'react';
export type PauseIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const PauseIcon: import("react").ForwardRefExoticComponent<Omit<PauseIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { PauseIcon };
