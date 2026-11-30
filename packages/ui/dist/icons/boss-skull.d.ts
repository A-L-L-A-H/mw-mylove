import { type SVGProps } from 'react';
export type BossSkullIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const BossSkullIcon: import("react").ForwardRefExoticComponent<Omit<BossSkullIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { BossSkullIcon };
