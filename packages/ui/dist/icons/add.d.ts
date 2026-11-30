import { type SVGProps } from 'react';
export type AddIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const AddIcon: import("react").ForwardRefExoticComponent<Omit<AddIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { AddIcon };
