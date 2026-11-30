import { type SVGProps } from 'react';
export type ActivityIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ActivityIcon: import("react").ForwardRefExoticComponent<Omit<ActivityIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ActivityIcon };
