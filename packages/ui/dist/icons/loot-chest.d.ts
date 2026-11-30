import { type SVGProps } from 'react';
export type LootChestIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const LootChestIcon: import("react").ForwardRefExoticComponent<Omit<LootChestIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { LootChestIcon };
