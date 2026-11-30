import { type SVGProps } from 'react';
export type EditIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const EditIcon: import("react").ForwardRefExoticComponent<Omit<EditIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { EditIcon };
