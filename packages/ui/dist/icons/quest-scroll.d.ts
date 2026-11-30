import { type SVGProps } from 'react';
export type QuestScrollIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const QuestScrollIcon: import("react").ForwardRefExoticComponent<Omit<QuestScrollIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { QuestScrollIcon };
