import { type SVGProps } from 'react';
export type PlayIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const PlayIcon: import("react").ForwardRefExoticComponent<Omit<PlayIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { PlayIcon };
