import { type SVGProps } from 'react';
export type ElementVoltIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ElementVoltIcon: import("react").ForwardRefExoticComponent<Omit<ElementVoltIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ElementVoltIcon };
