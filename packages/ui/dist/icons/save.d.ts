import { type SVGProps } from 'react';
export type SaveIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SaveIcon: import("react").ForwardRefExoticComponent<Omit<SaveIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SaveIcon };
