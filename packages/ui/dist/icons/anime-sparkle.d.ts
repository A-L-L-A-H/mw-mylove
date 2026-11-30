import { type SVGProps } from 'react';
export type AnimeSparkleIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const AnimeSparkleIcon: import("react").ForwardRefExoticComponent<Omit<AnimeSparkleIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { AnimeSparkleIcon };
