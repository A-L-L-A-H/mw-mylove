import { type SVGProps } from 'react';
export type KeyframeDiamondIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const KeyframeDiamondIcon: import("react").ForwardRefExoticComponent<Omit<KeyframeDiamondIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { KeyframeDiamondIcon };
