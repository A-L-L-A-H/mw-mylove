import { type SVGProps } from 'react';
export type TagIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const TagIcon: import("react").ForwardRefExoticComponent<Omit<TagIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { TagIcon };
