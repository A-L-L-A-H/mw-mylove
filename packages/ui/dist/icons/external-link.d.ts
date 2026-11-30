import { type SVGProps } from 'react';
export type ExternalLinkIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ExternalLinkIcon: import("react").ForwardRefExoticComponent<Omit<ExternalLinkIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ExternalLinkIcon };
