import { type SVGProps } from 'react';
export type ImageIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ImageIcon: import("react").ForwardRefExoticComponent<Omit<ImageIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ImageIcon };
