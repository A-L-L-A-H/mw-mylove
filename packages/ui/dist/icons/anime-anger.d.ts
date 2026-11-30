import { type SVGProps } from 'react';
export type AnimeAngerIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const AnimeAngerIcon: import("react").ForwardRefExoticComponent<Omit<AnimeAngerIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { AnimeAngerIcon };
