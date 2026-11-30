import { type SVGProps } from 'react';
export type AttachmentIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const AttachmentIcon: import("react").ForwardRefExoticComponent<Omit<AttachmentIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { AttachmentIcon };
