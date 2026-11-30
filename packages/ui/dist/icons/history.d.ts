import { type SVGProps } from 'react';
export type HistoryIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const HistoryIcon: import("react").ForwardRefExoticComponent<Omit<HistoryIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { HistoryIcon };
