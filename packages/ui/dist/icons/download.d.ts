import { type SVGProps } from 'react';
export type DownloadIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const DownloadIcon: import("react").ForwardRefExoticComponent<Omit<DownloadIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { DownloadIcon };
