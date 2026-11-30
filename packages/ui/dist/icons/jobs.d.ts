import { type SVGProps } from 'react';
export type JobsIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const JobsIcon: import("react").ForwardRefExoticComponent<Omit<JobsIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { JobsIcon };
