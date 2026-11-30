import { type SVGProps } from 'react';
export type ElementVoidIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ElementVoidIcon: import("react").ForwardRefExoticComponent<Omit<ElementVoidIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ElementVoidIcon };
