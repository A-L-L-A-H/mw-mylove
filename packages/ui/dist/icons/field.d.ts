import { type SVGProps } from 'react';
export type FieldIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const FieldIcon: import("react").ForwardRefExoticComponent<Omit<FieldIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { FieldIcon };
