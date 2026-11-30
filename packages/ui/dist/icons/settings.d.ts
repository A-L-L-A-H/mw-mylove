import { type SVGProps } from 'react';
export type SettingsIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SettingsIcon: import("react").ForwardRefExoticComponent<Omit<SettingsIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SettingsIcon };
