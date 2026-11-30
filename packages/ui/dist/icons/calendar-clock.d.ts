import { type SVGProps } from 'react';
export type CalendarClockIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CalendarClockIcon: import("react").ForwardRefExoticComponent<Omit<CalendarClockIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CalendarClockIcon };
