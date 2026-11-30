import { type SVGProps } from 'react';
export type KeyIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const KeyIcon: import("react").ForwardRefExoticComponent<Omit<KeyIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { KeyIcon };
