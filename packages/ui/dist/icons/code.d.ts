import { type SVGProps } from 'react';
export type CodeIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const CodeIcon: import("react").ForwardRefExoticComponent<Omit<CodeIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { CodeIcon };
