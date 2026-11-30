import { type SVGProps } from 'react';
export type SparkleIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const SparkleIcon: import("react").ForwardRefExoticComponent<Omit<SparkleIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { SparkleIcon };
