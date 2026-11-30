import { type SVGProps } from 'react';
export type LanguageIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const LanguageIcon: import("react").ForwardRefExoticComponent<Omit<LanguageIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { LanguageIcon };
