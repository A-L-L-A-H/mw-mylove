import { type SVGProps } from 'react';
export type ElementIceIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ElementIceIcon: import("react").ForwardRefExoticComponent<Omit<ElementIceIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ElementIceIcon };
