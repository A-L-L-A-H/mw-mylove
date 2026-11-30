import { type SVGProps } from 'react';
export type TrophyCrownIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const TrophyCrownIcon: import("react").ForwardRefExoticComponent<Omit<TrophyCrownIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { TrophyCrownIcon };
