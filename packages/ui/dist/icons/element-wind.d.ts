import { type SVGProps } from 'react';
export type ElementWindIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ElementWindIcon: import("react").ForwardRefExoticComponent<Omit<ElementWindIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ElementWindIcon };
