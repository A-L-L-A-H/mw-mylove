import { type SVGProps } from 'react';
export type DeleteIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const DeleteIcon: import("react").ForwardRefExoticComponent<Omit<DeleteIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { DeleteIcon };
