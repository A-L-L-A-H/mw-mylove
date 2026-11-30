import { type SVGProps } from 'react';
export type InboxIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const InboxIcon: import("react").ForwardRefExoticComponent<Omit<InboxIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { InboxIcon };
