import { type SVGProps } from 'react';
export type CalendarIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CalendarIcon: import("react").ForwardRefExoticComponent<Omit<CalendarIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CalendarIcon };
