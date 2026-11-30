import { type SVGProps } from 'react';
export type AnimeSweatdropIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const AnimeSweatdropIcon: import("react").ForwardRefExoticComponent<Omit<AnimeSweatdropIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { AnimeSweatdropIcon };
