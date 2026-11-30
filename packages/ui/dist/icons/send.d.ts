import { type SVGProps } from 'react';
export type SendIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SendIcon: import("react").ForwardRefExoticComponent<Omit<SendIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SendIcon };
