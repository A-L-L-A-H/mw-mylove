import { type SVGProps } from 'react';
export type PotionFlaskIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const PotionFlaskIcon: import("react").ForwardRefExoticComponent<Omit<PotionFlaskIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { PotionFlaskIcon };
