import { type SVGProps } from 'react';
export type DocumentIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const DocumentIcon: import("react").ForwardRefExoticComponent<Omit<DocumentIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { DocumentIcon };
