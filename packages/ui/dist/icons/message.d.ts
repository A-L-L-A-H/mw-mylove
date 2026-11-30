import { type SVGProps } from 'react';
export type MessageIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const MessageIcon: import("react").ForwardRefExoticComponent<Omit<MessageIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { MessageIcon };
