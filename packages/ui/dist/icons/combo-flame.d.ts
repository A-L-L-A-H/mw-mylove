import { type SVGProps } from 'react';
export type ComboFlameIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ComboFlameIcon: import("react").ForwardRefExoticComponent<Omit<ComboFlameIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ComboFlameIcon };
