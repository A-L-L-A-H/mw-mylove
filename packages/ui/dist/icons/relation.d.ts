import { type SVGProps } from 'react';
export type RelationIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const RelationIcon: import("react").ForwardRefExoticComponent<Omit<RelationIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { RelationIcon };
