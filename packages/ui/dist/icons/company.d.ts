import { type SVGProps } from 'react';
export type CompanyIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CompanyIcon: import("react").ForwardRefExoticComponent<Omit<CompanyIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CompanyIcon };
