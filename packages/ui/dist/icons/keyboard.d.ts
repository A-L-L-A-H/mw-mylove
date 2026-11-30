import { type SVGProps } from 'react';
export type KeyboardIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const KeyboardIcon: import("react").ForwardRefExoticComponent<Omit<KeyboardIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { KeyboardIcon };
