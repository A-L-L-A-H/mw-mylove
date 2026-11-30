import { type SVGProps } from 'react';
export type ArchiveIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ArchiveIcon: import("react").ForwardRefExoticComponent<Omit<ArchiveIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ArchiveIcon };
