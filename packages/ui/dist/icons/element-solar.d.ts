import { type SVGProps } from 'react';
export type ElementSolarIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ElementSolarIcon: import("react").ForwardRefExoticComponent<Omit<ElementSolarIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ElementSolarIcon };
