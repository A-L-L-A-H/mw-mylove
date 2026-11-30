import { type SVGProps } from 'react';
export type TeamIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const TeamIcon: import("react").ForwardRefExoticComponent<Omit<TeamIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { TeamIcon };
