import { type SVGProps } from 'react';
export type LockIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const LockIcon: import("react").ForwardRefExoticComponent<Omit<LockIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { LockIcon };
