import { type SVGProps } from 'react';
export type ElementFireIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ElementFireIcon: import("react").ForwardRefExoticComponent<Omit<ElementFireIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ElementFireIcon };
