import { type SVGProps } from 'react';
export type FileSpreadsheetIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const FileSpreadsheetIcon: import("react").ForwardRefExoticComponent<Omit<FileSpreadsheetIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { FileSpreadsheetIcon };
