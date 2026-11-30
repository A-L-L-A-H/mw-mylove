import { type SVGProps } from 'react';
export type BookmarkIconProps = Omit<SVGProps<SVGSVGElement>, 'children' | 'title'> & {
    title?: string;
    size?: number | string;
};
declare const BookmarkIcon: import("react").ForwardRefExoticComponent<Omit<BookmarkIconProps, "ref"> & import("react").RefAttributes<SVGSVGElement>>;
export { BookmarkIcon };
