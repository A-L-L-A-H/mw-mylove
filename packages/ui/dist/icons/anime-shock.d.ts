import { type SVGProps } from 'react';
export type AnimeShockIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const AnimeShockIcon: import("react").ForwardRefExoticComponent<Omit<AnimeShockIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { AnimeShockIcon };
