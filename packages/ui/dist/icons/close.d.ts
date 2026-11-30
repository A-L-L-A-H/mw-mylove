import { type SVGProps } from 'react';
export type CloseIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CloseIcon: import("react").ForwardRefExoticComponent<Omit<CloseIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CloseIcon };
