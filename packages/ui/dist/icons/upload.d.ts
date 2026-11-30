import { type SVGProps } from 'react';
export type UploadIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const UploadIcon: import("react").ForwardRefExoticComponent<Omit<UploadIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { UploadIcon };
