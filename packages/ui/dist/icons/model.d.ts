import { type SVGProps } from 'react';
export type ModelIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const ModelIcon: import("react").ForwardRefExoticComponent<Omit<ModelIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { ModelIcon };
